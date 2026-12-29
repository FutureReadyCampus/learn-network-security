#!/usr/bin/env python3
"""Build the Learn Network catalog from the course Markdown source."""

from __future__ import annotations

import argparse
import json
from functools import partial
from html import escape
import re
import warnings
from pathlib import Path

import yaml


ROOT = Path(__file__).resolve().parents[1]
PAGE_ID_RE = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
YOUTUBE_ID_RE = re.compile(r"^[A-Za-z0-9_-]{11}$")
PAGE_ID_MARKER_RE = re.compile(r"\A\s*<!--\s*learn-page-id:\s*([a-z0-9]+(?:-[a-z0-9]+)*)\s*-->\s*")

TIERS = {"hero", "family", "none"}
GLOSSARY_ANCHORS_REQUIRED = False


def page_term_exclude(meta: dict) -> dict:
    return {"term_exclude": meta["term_exclude"]} if "term_exclude" in meta else {}


def lesson_page_ids(path: Path) -> tuple[list[str | None], list[str], str]:
    metadata, source = read_front_matter(path)
    sections = re.findall(r"^## (.+?)\s*\n(.*?)(?=^## |\Z)", source, re.M | re.S)
    marked = [page_marker(body, path)[0] for _, body in sections]
    if not marked:
        return [None], [metadata.get("title", "")], source
    page_groups = metadata.get("page_groups")
    if not page_groups:
        return marked, [heading.strip() for heading, _ in sections], source
    grouped, titles = [], []
    for group in page_groups:
        indices = group["sections"]
        if not indices or any(index < 1 or index > len(marked) for index in indices):
            raise ValueError(f"Invalid page group sections in {path}")
        ids = {marked[index - 1] for index in indices if marked[index - 1]}
        if len(ids) > 1:
            raise ValueError(f"A page group cannot combine multiple learn-page-id markers in {path}")
        grouped.append(next(iter(ids), None))
        titles.append(group["title"])
    return grouped, titles, source


def build_glossary(root: Path, lessons: list[tuple[str, list, list, str]]) -> tuple[list[dict], dict] | None:
    """lessons: [(lesson_id, page_ids, page_titles, source_text)] in course order."""
    terms_path = root / "glossary" / "terms.yaml"
    if not terms_path.is_file():
        return None
    try:
        entries = yaml.safe_load(terms_path.read_text(encoding="utf-8")) or []
    except yaml.YAMLError as error:
        raise ValueError(f"{terms_path}: invalid YAML: {error}") from error
    if not isinstance(entries, list):
        raise ValueError(f"{terms_path}: glossary must be a list")
    lesson_ids = {lesson_id for lesson_id, _, _, _ in lessons}
    lesson_texts = {lesson_id: source for lesson_id, _, _, source in lessons}
    lesson_titles = {lesson_id: titles for lesson_id, _, titles, _ in lessons}
    order, page_index, counter = {}, {}, 0
    for lesson_id, page_ids, _, _ in lessons:
        for index, page_id in enumerate(page_ids):
            counter += 1
            if page_id:
                order[(lesson_id, page_id)] = counter
            page_index[(lesson_id, index + 1)] = counter
    first_page = {lesson_id: page_index[(lesson_id, 1)] for lesson_id, ids, _, _ in lessons if ids}
    by_id, errors = {}, []

    def fail(term_id, message):
        errors.append(f"{terms_path}: term {term_id!r}: {message}")

    for entry in entries:
        if not isinstance(entry, dict):
            fail("?", "entry must be a mapping")
            continue
        term_id = entry.get("id")
        if not isinstance(term_id, str) or not term_id:
            fail("?", "id must be a non-empty string")
            continue
        if term_id in by_id:
            fail(term_id, "duplicate id")
        else:
            by_id[term_id] = entry
    emojis = {}
    glossary = []
    for entry in entries:
        if not isinstance(entry, dict) or not isinstance(entry.get("id"), str) or not entry["id"]:
            continue
        term_id, tier = entry["id"], entry.get("tier")
        out = dict(entry)
        aliases = entry.get("aliases", [])
        if not isinstance(aliases, list) or any(not isinstance(alias, str) or not alias for alias in aliases):
            fail(term_id, "aliases must be a list of non-empty strings")
            aliases = []
        out["aliases"] = aliases
        if tier not in TIERS:
            fail(term_id, f"invalid tier {tier!r}")
        elif tier == "hero":
            if not isinstance(entry.get("category"), str) or not entry.get("category") or not isinstance(entry.get("emoji"), str) or not entry.get("emoji"):
                fail(term_id, "hero needs category and emoji")
            elif "\u200d" in entry["emoji"]:
                fail(term_id, "emoji must not use ZWJ sequences")
            elif entry["emoji"] in emojis:
                fail(term_id, f"emoji {entry['emoji']} already used by {emojis[entry['emoji']]!r}")
            else:
                emojis[entry["emoji"]] = term_id
                if any(ord(character) >= 0x1FA70 for character in entry["emoji"]):
                    warnings.warn(f"{terms_path}: term {term_id!r} uses an emoji added in Unicode 13 or later", stacklevel=2)
        elif tier == "family":
            parent_id = entry.get("parent")
            parent = by_id.get(parent_id) if isinstance(parent_id, str) else None
            if parent is None or parent.get("tier") != "hero":
                fail(term_id, f"parent {parent_id!r} is not a hero term")
            else:
                out["emoji"], out["category"] = parent.get("emoji"), parent.get("category")
        for key in ("only_in", "not_in"):
            scope = entry.get(key, [])
            if not isinstance(scope, list) or any(not isinstance(lesson_id, str) for lesson_id in scope):
                fail(term_id, f"{key} must be a list of Lesson ids")
                continue
            for lesson_id in scope:
                if lesson_id not in lesson_ids:
                    fail(term_id, f"{key} names unknown Lesson {lesson_id!r}")
        anchor = entry.get("anchor")
        hint = entry.get("anchor_hint")
        if anchor is not None:
            lesson_id = anchor.get("lesson") if isinstance(anchor, dict) else None
            page_id = anchor.get("page") if isinstance(anchor, dict) else None
            key = (lesson_id, page_id)
            if not isinstance(lesson_id, str) or not isinstance(page_id, str) or key not in order:
                fail(term_id, f"anchor {key} does not match a Lesson Page ID")
            else:
                out["anchor"] = {**anchor, "page_index": order[key] - first_page[key[0]] + 1}
                out["order"] = order[key]
        elif hint is not None:
            lesson_id = hint.get("lesson") if isinstance(hint, dict) else None
            if not isinstance(lesson_id, str) or lesson_id not in first_page:
                fail(term_id, f"anchor_hint names unknown Lesson {lesson_id!r}")
            else:
                page_title = hint.get("page_title") if isinstance(hint, dict) else None
                if page_title:
                    try:
                        index = lesson_titles[lesson_id].index(page_title) + 1
                        out["order"] = page_index[(lesson_id, index)]
                    except ValueError:
                        fail(term_id, f"anchor_hint names unknown Page title {page_title!r} in Lesson {lesson_id!r}")
                else:
                    out["order"] = first_page[lesson_id]
                message = f"term {term_id!r} uses anchor_hint; replace it with a Page ID anchor"
                if GLOSSARY_ANCHORS_REQUIRED and tier in {"hero", "family"}:
                    fail(term_id, message)
                else:
                    warnings.warn(f"{terms_path}: {message}", stacklevel=2)
        elif tier in {"hero", "family"}:
            message = f"{terms_path}: term {term_id!r} has no anchor or anchor_hint"
            if GLOSSARY_ANCHORS_REQUIRED:
                fail(term_id, "needs anchor or anchor_hint")
            else:
                warnings.warn(message, stacklevel=2)
        glossary.append(out)

    def scope(entry):
        only_in = entry.get("only_in")
        not_in = entry.get("not_in", [])
        included = set(item for item in only_in if isinstance(item, str)) if isinstance(only_in, list) else lesson_ids
        if only_in is None:
            included = lesson_ids
        excluded = set(item for item in not_in if isinstance(item, str)) if isinstance(not_in, list) else set()
        return included - excluded

    seen = {}
    for entry in glossary:
        for alias in entry.get("aliases", []):
            if "·" in alias or ", " in alias:
                fail(entry["id"], f"alias {alias!r} combines multiple terms")
            for other in seen.get(alias.lower(), []):
                if scope(entry) & scope(other):
                    fail(entry["id"], f"alias {alias!r} collides with {other['id']!r}")
            seen.setdefault(alias.lower(), []).append(entry)
        anchor = entry.get("anchor") or entry.get("anchor_hint")
        lesson_id = anchor.get("lesson") if isinstance(anchor, dict) else None
        source = lesson_texts.get(lesson_id, "") if isinstance(lesson_id, str) else ""
        if isinstance(lesson_id, str) and lesson_id in lesson_ids and source and not any(alias.lower() in source.lower() for alias in entry.get("aliases", [])):
            warnings.warn(f"{terms_path}: no alias for term {entry['id']!r} appears in anchor Lesson {lesson_id!r}", stacklevel=2)
    if errors:
        raise ValueError("Invalid glossary:\n" + "\n".join(errors))
    return glossary, by_id


def validate_term_excludes(exclusions: list[tuple[str, list]], term_ids: set[str]) -> None:
    for lesson_id, term_list in exclusions:
        if not isinstance(term_list, list) or any(not isinstance(term_id, str) for term_id in term_list):
            raise ValueError(f"term_exclude must be a list of term ids in {lesson_id}")
        for term_id in term_list:
            if term_id not in term_ids:
                raise ValueError(f"term_exclude names unknown term {term_id!r} in {lesson_id}")


def page_marker(body: str, path: Path) -> tuple[str | None, str]:
    match = PAGE_ID_MARKER_RE.match(body)
    if match:
        return match.group(1), body[match.end():]
    if "learn-page-id:" in body:
        raise ValueError(f"Page ID marker must appear immediately after a Page heading in {path}")
    return None, body


def page_metadata_by_id(metadata: list, path: Path) -> dict[str, dict]:
    result = {}
    for item in metadata:
        if not isinstance(item, dict):
            raise ValueError(f"Page metadata entries must be objects in {path}")
        page_id = item.get("page_id")
        if page_id is None:
            if "video" in item:
                raise ValueError(f"Page video metadata requires page_id in {path}")
            continue
        if not isinstance(page_id, str) or not PAGE_ID_RE.fullmatch(page_id):
            raise ValueError(f"Invalid page_id in {path}: {page_id!r}")
        if page_id in result:
            raise ValueError(f"Duplicate page_id metadata in {path}: {page_id}")
        result[page_id] = item
    return result


def validate_page_video(metadata: dict, page_id: str, path: Path) -> dict:
    video = metadata.get("video")
    if video is None:
        return {}
    if not isinstance(video, dict) or not isinstance(video.get("video_id"), str) or not YOUTUBE_ID_RE.fullmatch(video["video_id"]):
        raise ValueError(f"Page video needs an 11-character YouTube video_id in {path}: {page_id}")
    if not isinstance(video.get("title"), str) or not video["title"].strip():
        raise ValueError(f"Page video needs a title in {path}: {page_id}")
    if "creator" in video and (not isinstance(video["creator"], str) or not video["creator"].strip()):
        raise ValueError(f"Page video creator must be non-empty text in {path}: {page_id}")
    if "duration_seconds" in video and (
        isinstance(video["duration_seconds"], bool)
        or not isinstance(video["duration_seconds"], (int, float))
        or video["duration_seconds"] <= 0
    ):
        raise ValueError(f"Page video duration_seconds must be positive in {path}: {page_id}")
    return {"video": {
        key: video[key] for key in ("video_id", "title", "creator", "duration_seconds", "required") if key in video
    }}


def page_questions(value, path: Path, page_number: int) -> list[dict]:
    if not isinstance(value, list):
        raise ValueError(f"Page questions must be a list in {path}, page {page_number}")
    if not value:
        return []
    if len(value) < 2:
        raise ValueError(f"Page needs at least two questions in {path}, page {page_number}")
    for index, question in enumerate(value, 1):
        where = f"{path}, page {page_number}, question {index}"
        if not isinstance(question, dict) or not isinstance(question.get("prompt"), str) or not question["prompt"].strip():
            raise ValueError(f"Question needs a prompt in {where}")
        kind = question.get("kind")
        if index == 1 and (kind, question.get("difficulty")) != ("choice", "easy"):
            raise ValueError(f"The first Page question must be an easy choice question in {where}")
        if kind == "choice":
            if question.get("difficulty") not in {"easy", "medium", "hard"}:
                raise ValueError(f"Choice question difficulty must be easy, medium, or hard in {where}")
            choices = question.get("choices")
            if not isinstance(choices, list) or len(choices) not in {4, 5} or any(not isinstance(choice, dict) for choice in choices):
                raise ValueError(f"Choice question needs four choices (or five for legacy content) in {where}")
            ids = [choice.get("id") for choice in choices]
            if any(not isinstance(choice_id, str) or not choice_id.strip() for choice_id in ids) or len(set(ids)) != len(choices) or question.get("answer") not in ids:
                raise ValueError(f"Choice question needs unique choices and a valid answer in {where}")
            if any(not isinstance(choice.get("text"), str) or not choice["text"].strip()
                   or not isinstance(choice.get("feedback"), str) or not choice["feedback"].strip()
                   for choice in choices):
                raise ValueError(f"Every choice needs text and feedback in {where}")
        elif kind == "short":
            answers = question.get("answers")
            if not isinstance(answers, list) or not answers or any(not isinstance(answer, str) or not answer.strip() for answer in answers):
                raise ValueError(f"Short question needs accepted answers in {where}")
        else:
            raise ValueError(f"Question kind must be choice or short in {where}")
    return value


def read_front_matter(path: Path) -> tuple[dict, str]:
    text = path.read_text(encoding="utf-8")
    match = re.match(r"\A---\s*\n(.*?)\n---\s*\n?(.*)\Z", text, re.S)
    if not match:
        raise ValueError(f"Missing YAML front matter: {path}")
    metadata = yaml.safe_load(match.group(1)) or {}
    return metadata, match.group(2).strip()


def split_paragraphs(text: str) -> list[str]:
    paragraphs = []
    for block in re.split(r"\n\s*\n", text.strip()):
        block = block.strip()
        if not block:
            continue
        block = re.sub(r"^```[^\n]*\n|\n```$", "", block)
        lines = block.splitlines()
        if len(lines) > 1 and all(re.match(r"^(?:\d+\.|[-*])\s+", line) for line in lines):
            paragraphs.extend(lines)
        else:
            paragraphs.append(block)
    paragraphs = [re.sub(r"\*\*(.*?)\*\*", r"\1", item) for item in paragraphs]
    return paragraphs


def lesson_asset(
    path: Path,
    filename: str,
    lesson_meta: dict,
    animation_assets: dict,
    animated: bool = False,
) -> Path:
    relative = Path(filename)
    if relative.is_absolute() or ".." in relative.parts:
        raise ValueError(f"Unsafe Lesson asset path {filename!r} in {path}")
    candidates = []
    if animated:
        lesson_animation_dir = lesson_meta.get("animations_dir")
        if lesson_animation_dir:
            candidates.append(ROOT / lesson_animation_dir / relative.name)
        lesson_runtime_dir = lesson_meta.get("runtime_assets_dir")
        if lesson_runtime_dir:
            candidates.append(path.parent / lesson_runtime_dir / relative.name)
    candidates.append(path.parent / relative)
    asset = next((candidate for candidate in candidates if candidate.is_file()), None)
    if asset is None:
        raise FileNotFoundError(f"Missing Lesson asset {filename} for {path}")
    return asset.resolve()


def repository_asset_path(path: Path) -> str:
    """Return a normalized repository-relative path for a resolved asset."""
    return path.resolve().relative_to(ROOT.resolve()).as_posix()


def authored_reading_pages(path: Path, lesson_meta: dict, animation_assets: dict) -> list[dict]:
    _, source = read_front_matter(path)
    sections = re.findall(r"^## (.+?)\s*\n(.*?)(?=^## |\Z)", source, re.M | re.S)
    pages_meta = lesson_meta.get("pages", [])
    page_metadata = lesson_meta.get("page_metadata", [])
    anchored_metadata = page_metadata_by_id(page_metadata, path)
    concepts = {item["id"]: item for item in lesson_meta.get("concepts", [])}
    quiz_file = lesson_meta.get("quiz_file")
    quiz_sets = {}
    if quiz_file:
        quiz_path = lesson_asset(path, quiz_file, lesson_meta, animation_assets)
        quiz_data = yaml.safe_load(quiz_path.read_text(encoding="utf-8")) or {}
        quiz_sets = quiz_data.get("quizzes", {})
        if not isinstance(quiz_sets, dict):
            raise ValueError(f"Quiz file needs a quizzes mapping: {quiz_path}")
    if not sections or len(sections) != len(pages_meta):
        raise ValueError(f"Page metadata does not match Lesson headings in {path}")

    marked_sections = []
    seen_page_ids = set()
    for heading, body in sections:
        page_id, body = page_marker(body, path)
        if page_id and page_id in seen_page_ids:
            raise ValueError(f"Duplicate learn-page-id marker in {path}: {page_id}")
        if page_id:
            seen_page_ids.add(page_id)
        marked_sections.append((heading, body, page_id))
    missing_ids = set(anchored_metadata) - seen_page_ids
    if missing_ids:
        raise ValueError(f"Page metadata references unknown page_id in {path}: {', '.join(sorted(missing_ids))}")

    illustrated = set(lesson_meta.get("illustrated_concepts", []))
    diagram = lesson_meta.get("diagram", {}).get("file")
    pages = []
    used_quizzes = set()
    for index, (heading, body, page_id) in enumerate(marked_sections):
        metadata = pages_meta[index]
        concept_ids = metadata.get("concepts", [])
        missing = [concept_id for concept_id in concept_ids if concept_id not in concepts]
        if missing:
            raise ValueError(f"Unknown Page concepts in {path}: {', '.join(missing)}")
        selected = [concepts[concept_id] for concept_id in concept_ids]
        inline_quizzes = []
        markers = list(re.finditer(r"<!--\s*quiz:\s*([\w-]+)\s*-->", body))
        for marker in markers:
            quiz_id = marker.group(1)
            if quiz_id not in quiz_sets or quiz_id in used_quizzes:
                raise ValueError(f"Unknown or repeated quiz marker {quiz_id!r} in {path}, page {index + 1}")
            before_marker = re.sub(r"<!--\s*quiz:\s*[\w-]+\s*-->", "", body[:marker.start()])
            inline_quizzes.append({
                "id": quiz_id,
                "after_paragraph": len(split_paragraphs(before_marker)),
                "questions": page_questions(quiz_sets[quiz_id].get("questions"), path, index + 1),
            })
            used_quizzes.add(quiz_id)
        clean_body = re.sub(r"<!--\s*quiz:\s*[\w-]+\s*-->", "", body)
        page = {
            "title": re.sub(r"\s*·\s*\d+:\d+.*$", "", heading).strip(),
            "paragraphs": split_paragraphs(clean_body),
            "terms": list(dict.fromkeys(
                term["term"] for concept in selected for term in concept.get("terms", [])
            )),
            "questions": page_questions(metadata.get("questions", []), path, index + 1),
        }
        if page_id and page_id in anchored_metadata:
            page.update(validate_page_video(anchored_metadata[page_id], page_id, path))
            page.update(page_term_exclude(anchored_metadata[page_id]))
        if inline_quizzes:
            page["inline_quizzes"] = inline_quizzes
        illustrations = []
        if index == 0 and diagram:
            asset = lesson_asset(path, diagram, lesson_meta, animation_assets)
            illustrations.append({
                "src": f"/api/v1/network-course-assets/{repository_asset_path(asset)}",
                "title": f"{page['title']} · 학습 흐름",
                "alt": f"{page['title']}의 개념 순서를 보여 주는 그림",
                "caption": "개념이 이어지는 순서를 확인해 보세요.",
            })
        for concept_id, concept in zip(concept_ids, selected):
            if concept_id not in illustrated:
                continue
            animations = ([concept["anim"]] if concept.get("anim") else []) + concept.get("additional_anims", [])
            for animation in animations:
                asset = lesson_asset(path, animation["file"], lesson_meta, animation_assets, animated=True)
                illustrations.append({
                    "src": f"/api/v1/network-course-assets/{repository_asset_path(asset)}",
                    "title": animation["title"],
                    "alt": animation["alt"],
                    "caption": animation["caption"],
                })
        positions = metadata.get("illustration_after_paragraph")
        if positions is not None:
            if len(positions) != len(illustrations):
                raise ValueError(f"Illustration positions do not match Page assets in {path}, page {index + 1}")
            for illustration, after_paragraph in zip(illustrations, positions):
                if after_paragraph < -1 or after_paragraph >= len(page["paragraphs"]):
                    raise ValueError(f"Illustration position is outside Page paragraphs in {path}, page {index + 1}")
                illustration["after_paragraph"] = after_paragraph
        for illustration in metadata.get("illustrations", []):
            asset = lesson_asset(path, illustration["file"], lesson_meta, animation_assets, animated=True)
            after_paragraph = illustration["after_paragraph"]
            if after_paragraph < -1 or after_paragraph >= len(page["paragraphs"]):
                raise ValueError(f"Illustration position is outside Page paragraphs in {path}, page {index + 1}")
            illustrations.append({
                "src": f"/api/v1/network-course-assets/{repository_asset_path(asset)}",
                "title": illustration.get("title", page["title"]),
                "alt": illustration["alt"],
                "caption": illustration["caption"],
                "after_paragraph": after_paragraph,
            })
        if illustrations:
            page["illustrations"] = illustrations
        pages.append(page)
    if used_quizzes != set(quiz_sets):
        unused = sorted(set(quiz_sets) - used_quizzes)
        raise ValueError(f"Quiz file has unplaced quizzes in {path}: {', '.join(unused)}")
    return pages


# Exercise Lessons mark where to work with `**[터미널]**`-style tags; show them as small icons.
_ICON_PATHS = {
    "터미널": ("#1f2937", '<path d="M6 8l4 4-4 4" /><path d="M12.5 16.5H18" />'),
    "VS Code": ("#1e78d6", '<path d="M9.5 8L5.5 12l4 4" /><path d="M14.5 8l4 4-4 4" /><path d="M13 7l-2 10" />'),
    "보고서": ("#c2410c", '<path d="M8 5.5h6l3 3V18.5H8z" /><path d="M10.5 12h4.5M10.5 15h4.5" />'),
    "브라우저": ("#0f766e", '<circle cx="12" cy="12" r="6.5" /><path d="M5.5 12h13M12 5.5c2.2 2.6 2.2 10.4 0 13M12 5.5c-2.2 2.6-2.2 10.4 0 13" />'),
}


def _app_icon(name: str, badge: str = "") -> str:
    color, glyph = _ICON_PATHS[name]
    label = f"{name} {badge}".strip()
    num = f'<b class="app-n">{badge}</b>' if badge else ""
    return (f'<span class="app-icon" role="img" aria-label="{label}" title="{label}">'
            f'<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><rect x="1" y="1" width="22" height="22" rx="5" fill="{color}"/>'
            f'<g fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">{glyph}</g></svg>{num}</span>')


def iconize(html: str) -> str:
    """Turn <strong>[터미널]</strong> style tags into icons; add a one-line legend for the icons on the page."""
    import re as _re

    used: list[str] = []

    def one(match: "re.Match[str]") -> str:
        text = match.group(1).strip()
        pair = _re.fullmatch(r"VS Code 또는 터미널", text)
        if pair:
            used.extend(["VS Code", "터미널"])
            return f'<span class="app-pair">{_app_icon("VS Code")}<span class="app-or">/</span>{_app_icon("터미널")}</span>'
        numbered = _re.fullmatch(r"터미널 (\d)", text)
        if numbered:
            used.append("터미널")
            return _app_icon("터미널", numbered.group(1))
        if text in _ICON_PATHS:
            used.append(text)
            return _app_icon(text)
        return match.group(0)

    out = _re.sub(r"<strong>\[([^\]<]{1,14})\]</strong>", one, html)
    if used:
        names = list(dict.fromkeys(used))
        legend = " · ".join(f'{_app_icon(n)} {n}' for n in names)
        out = f'<p class="app-legend">표시 안내: {legend}</p>' + out
    return out


def expand_includes(text: str) -> str:
    """`<!-- include: portfolio-starter/... -->` (or portfolio-prompts/) becomes a copyable code box with that file's content."""
    from html import escape

    def box(match: "re.Match[str]") -> str:
        rel = Path(match.group(1).strip())
        source = ROOT / rel
        if rel.parts[0] not in ("portfolio-starter", "portfolio-prompts") or ".." in rel.parts or not source.is_file():
            raise FileNotFoundError(f"include not found: {match.group(1)}")
        return f'<pre class="copyable"><code>{escape(source.read_text(encoding="utf-8"), quote=False)}</code></pre>'

    return re.sub(r"(?m)^<!--\s*include:\s*(\S+)\s*-->\s*$", box, text)


CHECKLIST_RE = re.compile(r"(?ms)^<!--\s*checklist(?P<optional>\s+optional)?\s*-->[ \t]*\n(?P<body>.*?)^<!--\s*/checklist\s*-->[ \t]*\n?")


def split_checklist(text: str, md) -> tuple[str, dict | None]:
    """`<!-- checklist -->` 블록(`- [ ] 항목` 줄들)을 본문에서 찾아 그 자리에 자리표시(`div.inline-check`)를 남긴다.

    한 Page 에 블록이 여러 개여도 된다(단계마다 그 단계 바로 아래에 둔다). 항목은 Page 전체에서 이어서 번호를 매기고,
    리더가 자리표시마다 그 블록의 항목을 그려 준다. 모든 블록이 `optional` 이면 Page 전체가 선택이다.
    """
    items: list[str] = []
    flags: list[bool] = []

    def hold(match):
        found = []
        for line in match.group("body").split("\n"):
            item = re.match(r"^\s*[-*]\s+\[[ xX]\]\s+(.+?)\s*$", line)
            if item:
                found.append(md.renderInline(item.group(1)))
        if not found:
            return ""
        optional = bool(match.group("optional"))
        marker = f'\n<div class="inline-check" data-start="{len(items)}" data-count="{len(found)}" data-optional="{int(optional)}"></div>\n\n'
        items.extend(found)
        flags.append(optional)
        return marker

    rest = CHECKLIST_RE.sub(hold, text)
    if not items:
        return rest, None
    return rest, {"optional": all(flags), "items": items}


def highlight_exercise(code: str, language: str, attributes: str, *, preview_answers: bool) -> str:
    """In an exercise fence, #| introduces a line revealed by the preview footer."""
    if attributes != "exercise":
        return ""
    from markdown_it.common.utils import escapeHtml

    parts = []
    for line in code.splitlines(keepends=True):
        if not preview_answers and line.startswith(("#| ", "#|= ")):
            continue
        if line.startswith("#|= "):
            original = parts.pop()
            parts.append(f'<span data-answer-line="{escape(line[4:])}">{original}</span>')
        elif line.startswith("#| "):
            parts.append(f'<span data-answer-line="{escape(line[3:])}"></span>')
        else:
            parts.append(escapeHtml(line))
    class_attr = f' class="language-{escape(language)}"' if language != "plain" else ""
    return f'<pre><code{class_attr}>{"".join(parts)}</code></pre>'


def markdown_pages(path: Path, lesson_meta: dict | None = None, *, preview_answers: bool = False) -> list[dict]:
    """Exercise Lessons: each `## ` heading (outside code fences) is a Page rendered from full Markdown."""
    from markdown_it import MarkdownIt

    highlight = partial(highlight_exercise, preview_answers=preview_answers)
    md = MarkdownIt("commonmark", {"html": True, "highlight": highlight}).enable("table")
    _, source = read_front_matter(path)
    if preview_answers:
        source = source.replace("<!-- preview-answer: ", "<!-- answer: ")
    else:
        source = re.sub(r"(?m)^<!-- preview-answer: [^\n]+ -->\n", "", source)
    debrief = re.search(r'<section class="practice-debrief">.*?</section>', source, re.S)
    sections, fenced = [], False
    for line in source.split("\n"):
        fenced ^= line.startswith("```")
        if not fenced and line.startswith("## "):
            sections.append([line[3:].strip(), []])
        elif sections:
            sections[-1][1].append(line)
    if not sections:
        raise ValueError(f"Lesson source has no Page headings: {path}")
    def figure(index: int) -> str:
        """assets/pNN.svg (NN = 1-based Page number) is shown above the Page text; its <title> is the alt text."""
        svg = path.parent / "assets" / f"p{index:02d}.svg"
        if not svg.is_file():
            return ""
        m = re.search(r"<title[^>]*>(.*?)</title>", svg.read_text(encoding="utf-8"), re.S)
        alt = re.sub(r"\s+", " ", m.group(1)).strip() if m else ""
        return (f'<figure class="page-figure"><img src="/api/v1/network-course-assets/{repository_asset_path(svg)}" '
                f'alt="{alt}" loading="lazy"></figure>')

    def inline_figures(html: str) -> str:
        """<img src="assets/x.svg"> written in a Lesson points at that Lesson's own assets folder."""
        def fix(match: "re.Match[str]") -> str:
            asset = path.parent / "assets" / match.group(1)
            if not asset.is_file():
                raise FileNotFoundError(f"Missing figure {match.group(1)} in {path}")
            return f'src="/api/v1/network-course-assets/{repository_asset_path(asset)}"'
        return re.sub(r'src="assets/([^"]+)"', fix, html)

    videos = (lesson_meta or {}).get("page_videos") or {}  # {page number: {video_id, title, creator, ...}}
    pages = []
    for i, (title, body) in enumerate(sections, 1):
        text, checklist = split_checklist("\n".join(body), md)

        def included_page(match):
            nonlocal checklist
            kind, lesson_number, page_title = match.groups()
            source = path.parent.parent / lesson_number / "lesson.md"
            if source == path or not source.is_file():
                raise ValueError(f"Answer lesson not found: {source}")
            matches = [page for page in markdown_pages(source, preview_answers=preview_answers) if page["title"] == page_title]
            if len(matches) != 1:
                raise ValueError(f"Included page not found or duplicated: {page_title} in {source}")
            html = matches[0]["html"]
            included_checklist = matches[0].get("checklist")
            if included_checklist:
                if checklist or kind == "answer":
                    raise ValueError(f"Included checklist cannot be combined: {source}")
                checklist = included_checklist
            if kind == "answer":
                label = "정답과 해설"
                if debrief:
                    label = "코드와 실행 결과"
                    if debrief.group() not in text:
                        label = "문제 해결 과정"
                        html = md.render(debrief.group()) + "<h3>코드와 실행 결과</h3>" + html
                return f'<details class="exercise-answer"><summary>{label} 보기</summary>{html}</details>'
            return html

        text = re.sub(r"(?m)^<!-- (answer|page): (\d{2})\|(.*?) -->$", included_page, text)
        illustration = figure(i)
        if "<!-- page-figure -->" in text:
            text = text.replace("<!-- page-figure -->", illustration)
            illustration = ""
        html = illustration + inline_figures(iconize(md.render(expand_includes(text))))
        if not preview_answers:
            # Some exercise boxes embed answer attributes directly in HTML.
            html = re.sub(r' data-answer-line="[^"]*"', "", html)
        page = {"title": title, "paragraphs": [], "html": html, "terms": [], "questions": []}
        if checklist:
            page["checklist"] = checklist
        if i in videos:
            page.update(validate_page_video({"video": videos[i]}, f"page {i}", path))
        pages.append(page)
    return pages


def reading_pages(path: Path, lesson_meta: dict, animation_assets: dict, *, preview_answers: bool = False) -> list[dict]:
    if lesson_meta.get("render") == "markdown":
        return markdown_pages(path, lesson_meta, preview_answers=preview_answers)
    if "pages" in lesson_meta and "concepts" in lesson_meta:
        return authored_reading_pages(path, lesson_meta, animation_assets)
    source = path.read_text(encoding="utf-8")
    sections = re.findall(r"^## (.+?)\s*\n(.*?)(?=^## |\Z)", source, re.M | re.S)
    if not sections:
        title = lesson_meta["title"]
        body = re.sub(r"\A---\s*\n.*?\n---\s*\n?", "", source, count=1, flags=re.S)
        body = re.sub(r"\A#\s+.+\n", "", body, count=1, flags=re.M).strip()
        sections = [(title, body)]
    guide_path = lesson_meta.get("beginner_guide")
    concepts = json.loads((ROOT / guide_path).read_text(encoding="utf-8"))["concepts"] if guide_path else []
    page_metadata = lesson_meta.get("page_metadata", [])
    anchored_metadata = page_metadata_by_id(page_metadata, path)
    marked_sections = []
    seen_page_ids = set()
    for heading, body in sections:
        page_id, body = page_marker(body, path)
        if page_id and page_id in seen_page_ids:
            raise ValueError(f"Duplicate learn-page-id marker in {path}: {page_id}")
        if page_id:
            seen_page_ids.add(page_id)
        marked_sections.append((heading, body, page_id))
    missing_ids = set(anchored_metadata) - seen_page_ids
    if missing_ids:
        raise ValueError(f"Page metadata references unknown page_id in {path}: {', '.join(sorted(missing_ids))}")
    page_groups = lesson_meta.get("page_groups")
    if page_groups:
        grouped_sections = []
        for group in page_groups:
            indices = group["sections"]
            if not indices or any(index < 1 or index > len(sections) for index in indices):
                raise ValueError(f"Invalid page group sections in {path}")
            members = [marked_sections[index - 1] for index in indices]
            ids = {member[2] for member in members if member[2]}
            if len(ids) > 1:
                raise ValueError(f"A page group cannot combine multiple learn-page-id markers in {path}")
            grouped_sections.append((group["title"], "\n\n".join(member[1] for member in members), next(iter(ids), None)))
        sections = grouped_sections
    else:
        sections = marked_sections
    diagram_ref = lesson_meta.get("wiki_diagram")
    diagram_path = ROOT / diagram_ref if diagram_ref else None
    illustrated_pages = lesson_meta.get("illustrated_pages", [])
    lesson_animation_dir = lesson_meta.get("animations_dir")
    pages = []
    for index, (heading, body, page_id) in enumerate(sections):
        title = re.sub(r"\s*·\s*\d+:\d+.*$", "", heading).strip()
        concept_indices = [section_index - 1 for section_index in page_groups[index]["sections"]] if page_groups else ([min(index, len(concepts) - 1)] if concepts else [])
        page_concepts = [concepts[concept_index] for concept_index in concept_indices if concept_index < len(concepts)]
        page_meta = anchored_metadata.get(page_id, page_metadata[index] if index < len(page_metadata) else {})
        questions = page_questions(page_meta.get("questions", []), path, index + 1)
        inline_quizzes = []
        paragraph_count = len(split_paragraphs(body))
        placements = page_meta.get("question_placements")
        legacy_inline_questions_after = page_meta.get("inline_questions_after")
        if placements is not None and legacy_inline_questions_after is not None:
            raise ValueError(f"Use question_placements or inline_questions_after, not both, in {path}, page {index + 1}")
        if placements is None and legacy_inline_questions_after is not None:
            if not questions:
                raise ValueError(f"inline_questions_after requires at least one Page question in {path}, page {index + 1}")
            placements = [{"question_id": questions[0]["id"], "after_paragraph": legacy_inline_questions_after}]
        if placements is not None:
            if not isinstance(placements, list) or not placements:
                raise ValueError(f"question_placements must be a non-empty list in {path}, page {index + 1}")
            questions_by_id = {question["id"]: (question_index, question) for question_index, question in enumerate(questions)}
            placed_ids = set()
            placed_indices = []
            for placement_index, placement in enumerate(placements, 1):
                if not isinstance(placement, dict):
                    raise ValueError(f"Question placement must be an object in {path}, page {index + 1}")
                question_id = placement.get("question_id")
                after_paragraph = placement.get("after_paragraph")
                if question_id not in questions_by_id or question_id in placed_ids:
                    raise ValueError(f"Unknown or repeated question_id in placement {placement_index} in {path}, page {index + 1}")
                if not isinstance(after_paragraph, int) or after_paragraph < 1 or after_paragraph >= paragraph_count:
                    raise ValueError(f"after_paragraph must point between paragraphs in {path}, page {index + 1}")
                question_index, question = questions_by_id[question_id]
                placed_indices.append(question_index)
                inline_quizzes.append({
                    "id": f"{page_id or f'page-{index + 1}'}-checkpoint-{placement_index}",
                    "after_paragraph": after_paragraph,
                    "start_index": question_index,
                    "questions": [question],
                })
                placed_ids.add(question_id)
            if placed_indices != list(range(len(placements))):
                raise ValueError(f"question_placements must place Page questions in order from the beginning in {path}, page {index + 1}")
            questions = [question for question in questions if question["id"] not in placed_ids]
        page = {
            "title": title,
            "paragraphs": split_paragraphs(body),
            "terms": page_meta.get("terms", list(dict.fromkeys(item["term"] for concept in page_concepts for item in concept.get("terms", [])))),
            "questions": questions,
        }
        if inline_quizzes:
            page["inline_quizzes"] = inline_quizzes
            if questions:
                page["question_start_index"] = len(placed_ids)
        if page_id and page_id in anchored_metadata:
            page.update(validate_page_video(page_meta, page_id, path))
            page.update(page_term_exclude(page_meta))
        illustrations = []
        if index == 0 and diagram_path and diagram_path.is_file():
            illustrations.append({
                "src": f"/api/v1/network-course-assets/{repository_asset_path(diagram_path)}",
                "title": f"{title} · 학습 흐름",
                "alt": f"{title}의 개념 순서와 강의 시점을 보여 주는 학습 흐름도",
                "caption": "개념이 이어지는 순서를 확인해 보세요.",
            })
        animations = page_meta.get("animations")
        if animations is None and index + 1 in illustrated_pages:
            animations = [anim for concept in page_concepts for anim in ([concept["anim"]] if concept.get("anim") else []) + concept.get("additional_anims", [])]
        if animations:
            for anim in animations:
                animation_dir = ROOT / lesson_animation_dir if lesson_animation_dir else path.parent / "assets" / "animations"
                asset = animation_dir / anim["file"]
                if not asset.is_file():
                    asset = None
                if asset is None:
                    raise FileNotFoundError(f"Missing SVG animation {anim['file']} for {path}")
                illustrations.append({
                    "src": f"/api/v1/network-course-assets/{repository_asset_path(asset)}",
                    "title": anim["title"],
                    "alt": anim["alt"],
                    "caption": anim["caption"],
                })
        illustration_positions = page_meta.get("illustration_after_paragraph")
        if illustration_positions is not None:
            if len(illustration_positions) != len(illustrations):
                raise ValueError(f"Illustration positions do not match Page assets in {path}, page {index + 1}")
            for illustration, after_paragraph in zip(illustrations, illustration_positions):
                if not isinstance(after_paragraph, int) or after_paragraph < -1 or after_paragraph >= len(page["paragraphs"]):
                    raise ValueError(f"Illustration position is outside Page paragraphs in {path}, page {index + 1}")
                illustration["after_paragraph"] = after_paragraph
        for extra in page_meta.get("illustrations", []):
            asset = lesson_asset(path, extra["file"], lesson_meta, animation_assets)
            after_paragraph = extra.get("after_paragraph", -1)
            if after_paragraph < -1 or after_paragraph >= len(page["paragraphs"]):
                raise ValueError(f"Illustration position is outside Page paragraphs in {path}, page {index + 1}")
            item = {
                "src": f"/api/v1/network-course-assets/{repository_asset_path(asset)}",
                "title": extra.get("title", title),
                "alt": extra["alt"],
                "caption": extra["caption"],
                "after_paragraph": after_paragraph,
            }
            for key in ("credit", "source_url", "license_label", "license_url"):
                if key in extra:
                    item[key] = extra[key]
            illustrations.append(item)
        if illustrations:
            page["illustrations"] = illustrations
        pages.append(page)
    if not pages:
        raise ValueError(f"Lesson source has no Page headings: {path}")
    return pages


def attach_anatomy(pages: list[dict], metadata: dict, path: Path) -> None:
    """Resolve reviewed page titles, keeping the original illustrations intact."""
    figures = metadata.get("anatomy", [])
    if not isinstance(figures, list):
        raise ValueError(f"Expected an anatomy list in {path}")
    for spec in figures:
        if not isinstance(spec, dict) or set(spec) - {"page", "device", "initial", "after_paragraph", "replaces"}:
            raise ValueError(f"Invalid anatomy fields in {path}")
        matches = [page for page in pages if page["title"] == spec.get("page")]
        if len(matches) != 1:
            raise ValueError(f"Unknown or ambiguous anatomy page in {path}: {spec.get('page')}")
        page = matches[0]
        device = spec.get("device")
        position = spec.get("after_paragraph")
        original = spec.get("replaces", [])
        html = page.get("html", "")
        count = len(re.findall(r"<p(?: |>)", html)) if html else len(page["paragraphs"])
        assets = {Path(i["src"]).name for i in page.get("illustrations", [])}
        assets.update(Path(src).name for src in re.findall(r'<img [^>]*src="([^"]+)"', html))
        previous = page.get("anatomy", [])
        if (not isinstance(device, str) or not PAGE_ID_RE.fullmatch(device)
                or type(position) is not int or not -1 <= position < count
                or not isinstance(original, list) or any(not isinstance(name, str) or name not in assets for name in original)
                or len(set(original)) != len(original)
                or any(other["device"] == device or set(other.get("replaces", [])) & set(original) for other in previous)
                or "initial" in spec and (type(spec["initial"]) is not int or not 0 <= spec["initial"] <= 255)):
            raise ValueError(f"Invalid anatomy placement or input in {path}: {device}")
        page.setdefault("anatomy", []).append({key: val for key, val in spec.items() if key != "page"})


def build(source_revision: str = "local-draft", source_label: str = "local draft", course_file: Path | None = None, *, preview_answers: bool = False) -> dict:
    course_file = course_file or ROOT / "course.yaml"
    course_meta = yaml.safe_load(course_file.read_text(encoding="utf-8"))
    units = []
    for item in course_meta["units"]:
        unit_path = ROOT / item["path"]
        if unit_path.exists():
            metadata, _ = read_front_matter(unit_path)
            title = metadata.get("title", item["title"])
            unit_id = metadata.get("id", item["id"])
        else:
            title, unit_id = item["title"], item["id"]
        units.append({"id": unit_id, "title": title})

    lessons, page_ids, exclusions = [], [], []
    unit_order = {item["id"]: index for index, item in enumerate(course_meta["units"])}
    for unit_config in course_meta["units"]:
        unit_path = ROOT / unit_config["path"]
        if not unit_path.exists():
            continue
        unit_meta, _ = read_front_matter(unit_path)
        for order, lesson_ref in enumerate(unit_meta.get("lessons", [])):
            lesson_path = unit_path.parent / lesson_ref["path"]
            lesson_meta, _ = read_front_matter(ROOT / lesson_path)
            lesson = {
                "id": lesson_meta["id"],
                "unit": unit_config["id"],
                "title": lesson_meta["title"],
                **({"source_lesson_ids": lesson_meta["source_lesson_ids"]}
                   if lesson_meta.get("source_lesson_ids") else {}),
                "terms": [],
                "pages": reading_pages(ROOT / lesson_path, lesson_meta, course_meta.get("animation_assets", {}), preview_answers=preview_answers),
                "source": "oeweo-network-wiki",
                "source_path": lesson_meta.get("source_wiki")
                or (lesson_meta.get("source", {}).get("lesson_path", "")
                    if isinstance(lesson_meta.get("source"), dict) else ""),
                "reading": [],
                "question": "",
                "choices": [],
                "scenario": "",
                "commands": [],
                "controls": [],
                "hint": "",
                "explain": "",
                "kind": "reading",
            }
            attach_anatomy(lesson["pages"], lesson_meta, ROOT / lesson_path)
            lessons.append((unit_order[unit_config["id"]], order, lesson))
            page_ids.append((lesson["id"], *lesson_page_ids(ROOT / lesson_path)))
            exclusions.extend((lesson["id"], page["term_exclude"]) for page in lesson["pages"] if "term_exclude" in page)
    lessons = [lesson for _, _, lesson in sorted(lessons, key=lambda item: (item[0], item[1]))]
    active_units = {lesson["unit"] for lesson in lessons}
    built = build_glossary(course_file.parent, page_ids)
    if built:
        validate_term_excludes(exclusions, set(built[1]))
    catalog = {
        "version": f"network-{source_revision}",
        "title": course_meta["course"]["title"],
        "units": [unit for unit in units if unit["id"] in active_units],
        "lessons": lessons,
        "limits": f"PREVIEW ONLY · {source_label} · not published",
        "preview_source": {
            "label": source_label,
            "sha": source_revision,
            "url": f"https://github.com/FutureReadyCampus/learn-network-security/commit/{source_revision}",
        },
    }
    route_aliases = course_meta.get("route_aliases")
    if course_meta.get("route_aliases_file"):
        alias_path = (ROOT / course_meta["route_aliases_file"]).resolve()
        if not alias_path.is_relative_to(ROOT.resolve()):
            raise ValueError("route_aliases_file must stay inside the repository")
        route_aliases = json.loads(alias_path.read_text(encoding="utf-8"))
    if route_aliases is not None:
        if not isinstance(route_aliases, list):
            raise ValueError("route_aliases must be a list")
        catalog["route_aliases"] = route_aliases
    completion_migration = course_meta.get("advanced_completion_migration")
    if completion_migration is not None:
        if not isinstance(completion_migration, dict):
            raise ValueError("advanced_completion_migration must be a mapping")
        catalog["advanced_completion_migration"] = completion_migration
    if built:
        catalog["glossary"] = built[0]
    return catalog


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=ROOT / "preview/learn-network-course.json")
    parser.add_argument("--source-revision", default="local-draft")
    parser.add_argument("--source-label", default="local draft")
    args = parser.parse_args()
    catalog = build(args.source_revision, args.source_label)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(catalog, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Built {len(catalog['units'])} units and {len(catalog['lessons'])} lessons: {args.output}")


if __name__ == "__main__":
    main()
