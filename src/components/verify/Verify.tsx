"use client";

import { Button } from "@heroui/button";
import { Input } from "@heroui/input";
import { EyeNone, EyeOpen, LockClosed } from "@kasuie/icon";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Encrypt } from "@/lib/utils";
import fetch from "@/lib/fetch";

export function Verify() {
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    const password = new FormData(event.currentTarget).get("password");
    if (!password) return setError("请输入管理密码。");
    setLoading(true);
    setError("");
    try {
      const res = await fetch.post("/api/verify", {
        checkCode: Encrypt(password),
      });
      if (!res.success) return setError("密码不正确，请重新输入。");
      router.replace("/config");
      router.refresh();
    } catch {
      setError("暂时无法验证，请检查网络后重试。");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="editor-glass mx-4 my-6 w-full max-w-sm px-6 py-7 shadow-mio-link sm:px-8 sm:py-8"
    >
      <h1 className="flex items-center justify-center gap-2 text-xl font-semibold">
        <LockClosed size={20} className="text-[var(--editor-accent)]" />
        主页设置
      </h1>
      <p className="mb-6 mt-1 text-center text-sm leading-6 text-[var(--editor-secondary)]">
        输入管理密码，继续编辑你的主页。
      </p>
      <Input
        name="password"
        label="管理密码"
        labelPlacement="outside-top"
        autoComplete="current-password"
        type={visible ? "text" : "password"}
        variant="bordered"
        isInvalid={!!error}
        errorMessage={error}
        onValueChange={() => setError("")}
        classNames={{
          input: "text-base text-white",
          label: "text-sm font-medium text-white",
          inputWrapper: "editor-field min-h-12",
          errorMessage: "text-rose-200",
        }}
        endContent={
          <button
            type="button"
            aria-label={visible ? "隐藏密码" : "显示密码"}
            className="-mr-2 grid size-11 shrink-0 place-items-center text-white/75 hover:text-white"
            onClick={() => setVisible(!visible)}
          >
            {visible ? <EyeNone size={18} /> : <EyeOpen size={18} />}
          </button>
        }
      />
      <Button
        isLoading={loading}
        type="submit"
        className="editor-action mt-5 h-12 w-full text-base"
      >
        进入设置
      </Button>
      <Link
        className="mt-2 block py-2.5 text-center text-sm font-medium text-white/85 hover:underline"
        href="/"
      >
        返回主页
      </Link>
    </form>
  );
}
