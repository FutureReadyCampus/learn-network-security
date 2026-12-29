import { useRef } from "react";

export const touchMenu = () =>
  navigator.maxTouchPoints > 0 ||
  matchMedia("(any-pointer: coarse), (max-width: 760px)").matches;

export default function LabPicker({
  items,
  value,
  disabled,
  choose,
}: {
  items: { id: string; title: string }[];
  value: string;
  disabled?: boolean;
  choose: (id: string) => void;
}) {
  const sheet = useRef<HTMLDialogElement>(null);
  if (!touchMenu())
    return (
      <select
        aria-label="실습 바로 가기"
        disabled={disabled}
        value={value}
        onChange={(e) => choose(e.target.value)}
      >
        {items.map((x) => (
          <option key={x.id} value={x.id}>
            {x.title}
          </option>
        ))}
      </select>
    );
  return (
    <>
      <button
        className="nf-pick"
        aria-haspopup="dialog"
        aria-label={
          "실습 바로 가기 · " + items.find((x) => x.id === value)?.title
        }
        disabled={disabled}
        onClick={() => sheet.current?.showModal()}
      >
        <span>{items.find((x) => x.id === value)?.title}</span> ▾
      </button>
      <dialog
        ref={sheet}
        className="nf-sheet"
        aria-label="실습 바로 가기"
        onCancel={(e) => e.stopPropagation()}
      >
        <div>
          <b>실습 바로 가기</b>
          <button onClick={() => sheet.current?.close()}>닫기 ×</button>
        </div>
        {items.map((x) => (
          <button
            key={x.id}
            aria-current={x.id === value}
            onClick={() => {
              sheet.current?.close();
              if (x.id !== value) choose(x.id);
            }}
          >
            {x.title}
          </button>
        ))}
      </dialog>
    </>
  );
}
