/*
 * @Author: kasuie
 * @Date: 2024-06-12 19:52:57
 * @LastEditors: kasuie
 * @LastEditTime: 2024-06-29 15:40:01
 * @Description:
 */
"use client";
import { Button } from "@heroui/button";
import { Cross, Download, ExternalLink, Home } from "@kasuie/icon";
import { configError } from "@/config/validate";
import { Appearance } from "./Appearance";
import { groups, Navigation } from "./Navigation";
import {
  patchLayoutOptions,
  resolveOptions,
  selectLayout,
  type LayoutDefinition,
} from "@/layouts/options";
import type { AppConfig } from "@/config/config";
import { type RuleItem } from "@/lib/rules";
import { Form, FormObj } from "../ui/form/Form";
import {
  memo,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type Dispatch,
  type SetStateAction,
} from "react";
import fetch from "@/lib/fetch";
import { useRouter } from "next/navigation";

// 老版本允许直接用一行文字作为页脚。只有用户编辑页脚时，才把它保存成对象。
function groupData(value: unknown): FormObj {
  if (typeof value === "string") return { text: value };
  return value && typeof value === "object" ? value : {};
}

const SettingsGroup = memo(function SettingsGroup({
  appearance,
  rules,
  field,
  value,
  setResult,
  layouts,
}: {
  appearance: boolean;
  rules: RuleItem[];
  field?: string;
  value: unknown;
  setResult: Dispatch<SetStateAction<FormObj>>;
  layouts: LayoutDefinition[];
}) {
  const form = groupData(value);
  const onMerge = (patch: FormObj) =>
    setResult((prev) =>
      field
        ? { ...prev, [field]: { ...groupData(prev[field]), ...patch } }
        : { ...prev, ...patch }
    );
  if (appearance) return <Appearance value={form} onMerge={onMerge} />;
  if (field !== "layoutConfig")
    return <Form form={form} rules={rules} onMerge={onMerge} />;

  const active = selectLayout(layouts, form.style);
  const sharedRules: RuleItem[] = [
    {
      field: "style",
      label: "布局风格",
      controlKey: "select",
      items: layouts.map(({ id, label }) => ({ label, value: id })),
    },
    ...rules,
  ];
  // 根据注册信息生成专属选项。编辑器与首页用同一套默认值和类型转换。
  const optionRules = active.fields?.map(({ field, label, choices }) => ({
    field,
    label,
    controlKey: "select",
    items: choices.map((item) => ({
      label: item.label,
      value: String(item.value),
    })),
  }));
  return (
    <>
      <Form
        form={{ ...form, style: active.id }}
        rules={sharedRules}
        onMerge={onMerge}
      />
      {optionRules?.length ? (
        <Form
          key={active.id}
          className="pt-4"
          rules={optionRules}
          form={resolveOptions(active, form)}
          onMerge={(patch) =>
            setResult((prev) => ({
              ...prev,
              layoutConfig: patchLayoutOptions(
                prev.layoutConfig ?? {},
                active,
                patch
              ),
            }))
          }
        />
      ) : null}
    </>
  );
});

export function Settings({
  config,
  layouts,
}: {
  config: AppConfig;
  layouts: LayoutDefinition[];
}) {
  const [result, setResult] = useState<FormObj>(config);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const [saved, setSaved] = useState<FormObj>(config);
  const [active, select] = useState(groups[0].id);
  const [error, setError] = useState("");
  const [pendingFile, setPendingFile] = useState<File>();
  const dialog = useRef<HTMLDialogElement>(null);
  const group = groups.find(({ id }) => id === active) ?? groups[0];
  const dirty =
    result !== saved && JSON.stringify(result) !== JSON.stringify(saved);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = true;
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const onSubmit = async (file?: File) => {
    if (loading) return;
    setLoading(true);
    setError("");
    try {
      const data = file ? JSON.parse(await file.text()) : result;
      const problem = configError(data, true);
      if (problem) {
        if (!file)
          select(problem.includes("globalStyle.") ? "appearance" : "main");
        setError(problem);
        return;
      }
      const url = file ? "/api/config?returnConfig=1" : "/api/config";
      const res = await fetch.post(url, data);
      if (!res.success) {
        setError(res.message || "保存失败，请重试。");
        return;
      }
      // 导入时数据库可能保留了文件中没有的字段，以服务端返回的整份配置为准。
      const next = file ? res.data : result;
      setSaved(next);
      if (file) setResult(next);
      router.refresh();
    } catch (cause) {
      setError(
        cause instanceof SyntaxError
          ? "文件不是有效的 JSON，请检查内容。"
          : "保存失败，请检查网络后重试。"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setPendingFile(file);
    dialog.current?.showModal();
  };

  return (
    <div className="flex h-dvh w-full min-w-0 max-w-[1100px] flex-col gap-2 p-2 pb-[max(.5rem,env(safe-area-inset-bottom))] pt-[max(.5rem,env(safe-area-inset-top))] md:mx-5 md:h-[min(calc(100dvh-3rem),820px)] md:gap-4 md:p-0">
      <header className="editor-glass flex shrink-0 items-center justify-between gap-1 px-3 py-1 shadow-mio-link sm:px-5 sm:py-2.5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="hidden text-[var(--editor-accent)] sm:flex">
            <Home size={21} />
          </span>
          <div className="min-w-0">
            <h1 className="whitespace-nowrap text-base font-semibold sm:text-xl">
              主页设置
            </h1>
            <p className="hidden truncate text-xs text-[var(--editor-secondary)] sm:block">
              {saved.name}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-0.5 text-sm font-medium text-white/90 sm:gap-1">
          <input
            ref={fileInputRef}
            onChange={handleFileChange}
            type="file"
            name="upload"
            accept=".json,application/json"
            hidden
          />
          <Button
            variant="light"
            size="sm"
            isDisabled={loading}
            className="h-11 min-w-0 gap-1.5 rounded-lg px-2 text-sm font-medium text-white/90 data-[hover=true]:bg-white/10 sm:px-3"
            onPress={() => fileInputRef.current?.click()}
            startContent={
              <Download size={16} className="hidden rotate-180 sm:block" />
            }
          >
            导入
          </Button>
          <a
            className="flex h-11 items-center gap-1.5 rounded-lg px-2 hover:bg-white/10 sm:px-3"
            href="/api/file"
            download
            title="下载已保存的配置"
          >
            <Download size={16} className="hidden sm:block" />
            导出
          </a>
          <a
            className="ml-1 flex h-10 items-center gap-1.5 whitespace-nowrap rounded-lg bg-white/10 px-2 transition-colors hover:bg-white/15 sm:px-4"
            href="/"
            target="_blank"
            rel="noreferrer"
          >
            <span>
              <span className="hidden sm:inline">查看</span>主页
            </span>
            <ExternalLink size={14} />
          </a>
        </div>
      </header>
      <div className="flex min-h-0 flex-1 flex-col gap-2 md:flex-row md:gap-4">
        <Navigation active={active} select={select} />
        <div className="editor-glass flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden shadow-mio-link">
          {/* 只挂载正在编辑的分组。切换时滚动位置回到顶部，所有草稿仍在 result 中。 */}
          <section
            key={active}
            aria-labelledby="settings-title"
            inert={loading}
            className="mio-scroll min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain px-3 py-3 sm:px-6 sm:py-5 lg:px-8"
          >
            {/* 手机的分组选择器已显示标题，保留标题供读屏软件定位。 */}
            <h2
              className="sr-only font-semibold md:not-sr-only md:text-2xl"
              id="settings-title"
            >
              {group.title}
            </h2>
            <p className="mb-2 text-sm leading-5 text-[var(--editor-secondary)] md:mb-4 md:mt-1">
              {group.description}
            </p>
            <SettingsGroup
              appearance={active === "appearance"}
              field={group.field}
              value={group.field ? result[group.field] : result}
              rules={group.rules}
              layouts={layouts}
              setResult={setResult}
            />
          </section>
          <footer className="shrink-0 border-t border-[var(--editor-line)] bg-black/10 px-3 py-2 sm:px-6 sm:py-3">
            {error && (
              <div
                role="alert"
                className="mb-2 flex items-center justify-between gap-2 rounded-lg bg-rose-950/70 px-3 py-2 text-sm text-rose-100"
              >
                <span className="min-w-0 break-words">{error}</span>
                <button
                  type="button"
                  className="p-2"
                  aria-label="关闭提示"
                  onClick={() => setError("")}
                >
                  <Cross size={15} />
                </button>
              </div>
            )}
            <div className="flex items-center justify-between gap-2">
              <span
                role="status"
                className="flex items-center gap-2 text-[13px] font-medium text-[var(--editor-secondary)] sm:text-sm"
              >
                <span
                  aria-hidden="true"
                  className={
                    "size-2 rounded-full " +
                    (dirty || loading ? "bg-amber-300" : "bg-emerald-400")
                  }
                />
                {loading ? "保存中…" : dirty ? "未保存" : "已保存"}
              </span>
              <div className="flex items-center gap-2">
                {dirty && (
                  <Button
                    variant="light"
                    isDisabled={loading}
                    className="h-11 min-w-0 rounded-lg px-2 font-medium text-white/90 data-[hover=true]:bg-white/10 sm:px-4"
                    onPress={() => {
                      setResult(saved);
                      setError("");
                    }}
                  >
                    撤销修改
                  </Button>
                )}
                <Button
                  isLoading={loading}
                  isDisabled={!dirty}
                  onPress={() => void onSubmit()}
                  className="editor-action h-11 min-w-0 px-3 sm:px-6"
                >
                  保存设置
                </Button>
              </div>
            </div>
          </footer>
        </div>
      </div>
      <dialog
        ref={dialog}
        className="editor-glass mio-scroll m-auto w-[min(92vw,420px)] overflow-y-auto p-5 text-left text-white shadow-mio-link backdrop:bg-black/50 sm:p-6"
        aria-labelledby="import-title"
        aria-describedby="import-description"
        onClose={() => setPendingFile(undefined)}
      >
        <div className="flex items-center justify-between">
          <h2 id="import-title" className="text-lg font-semibold">
            导入配置
          </h2>
          <button
            type="button"
            aria-label="关闭弹窗"
            className="-my-2 -mr-2 grid size-11 place-items-center rounded-lg text-white/80 hover:bg-white/10 hover:text-white"
            onClick={() => dialog.current?.close()}
          >
            <Cross size={17} />
          </button>
        </div>
        <p
          id="import-description"
          className="my-5 break-words text-sm leading-6 text-[var(--editor-secondary)]"
        >
          导入「{pendingFile?.name}
          」会立即更新站点，并替换当前草稿。建议先导出已保存的配置。
        </p>
        <div className="flex justify-end gap-3">
          <Button
            variant="flat"
            className="h-11 rounded-lg bg-white/10 text-white"
            onPress={() => dialog.current?.close()}
          >
            取消
          </Button>
          <Button
            className="editor-action h-11"
            onPress={() => {
              dialog.current?.close();
              if (pendingFile) void onSubmit(pendingFile);
            }}
          >
            确认导入
          </Button>
        </div>
      </dialog>
    </div>
  );
}
