/*
 * @Author: kasuie
 * @Date: 2024-05-23 11:11:18
 * @LastEditors: kasuie
 * @LastEditTime: 2024-05-23 15:38:38
 * @Description:
 */
import { useState, type MouseEvent } from "react";

export default function useModal(enabled = true) {
  const [isVisible, setVisible] = useState(false);

  // 入口消失时清掉打开状态，恢复入口后仍需用户主动点击。
  if (!enabled && isVisible) setVisible(false);

  const openModal = (event: MouseEvent<HTMLButtonElement>) => {
    if (!enabled) return;
    // 有些浏览器点击按钮时不会自动聚焦，显式聚焦让 dialog 关闭后能回到入口。
    event.currentTarget.focus({ preventScroll: true });
    setVisible(true);
  };

  return {
    isVisible: enabled && isVisible,
    openModal,
    closeModal: () => setVisible(false),
  };
}
