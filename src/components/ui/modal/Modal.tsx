/*
 * @Author: kasuie
 * @Date: 2024-05-23 10:54:46
 * @LastEditors: kasuie
 * @LastEditTime: 2024-06-28 22:44:46
 * @Description:
 */
import { useId, useLayoutEffect, useRef, type ReactNode } from "react";
import { Cross } from "@kasuie/icon";
import { motion, useReducedMotion } from "framer-motion";

export function Modal({
  children,
  title,
  closeModal,
}: {
  children?: ReactNode;
  title: string;
  closeModal: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const reduceMotion = useReducedMotion();
  const fade = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    transition: { duration: reduceMotion ? 0 : 0.22 },
    exit: { opacity: 0, transition: { duration: reduceMotion ? 0 : 0.16 } },
  };

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    // showModal 会把弹框放到浏览器顶层，留在布局里就可以直接沿用站点主题色。
    const { style } = document.body;
    const overflow = style.overflow;
    dialog.showModal();
    style.overflow = "hidden";
    return () => {
      // 等退场动画结束，才把焦点和滚动交还主页。
      dialog.close();
      style.overflow = overflow;
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="mio-modal fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none items-center justify-center overflow-hidden overscroll-none border-0 bg-transparent backdrop:bg-transparent open:flex"
      onCancel={(event) => {
        event.preventDefault();
        closeModal();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) closeModal();
      }}
    >
      {/* 遮罩和内容原地淡入淡出。缩放或平移会让列表和文字在开关时晃动。 */}
      <motion.div
        aria-hidden="true"
        className="mio-modal-shade pointer-events-none absolute inset-0"
        {...fade}
      />
      <motion.div
        className="mio-modal-panel relative flex max-h-full w-full min-w-0 max-w-[46rem] flex-col overflow-hidden rounded-3xl"
        {...fade}
      >
        <header className="flex shrink-0 items-center gap-3 px-4 pb-2 pt-4 sm:px-6 sm:pt-5">
          <span
            aria-hidden="true"
            className="h-5 w-1 shrink-0 rounded-full bg-[var(--primary-color)]"
          />
          <h2 id={titleId} className="flex-1 truncate text-xl font-semibold">
            {title}
          </h2>
          <button
            type="button"
            aria-label="关闭弹窗"
            className="-mr-1 grid size-11 shrink-0 place-items-center rounded-full text-home-ink/75 transition-colors hover:text-home-ink focus-visible:outline-2 focus-visible:outline-offset-2"
            onClick={closeModal}
          >
            <Cross size={18} />
          </button>
        </header>
        <div className="mio-scroll min-h-0 overflow-y-auto overscroll-contain px-4 pb-4 pt-1.5 sm:px-6 sm:pb-6">
          {children}
        </div>
      </motion.div>
    </dialog>
  );
}
