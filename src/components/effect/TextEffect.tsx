/*
 * @Author: kasuie
 * @Date: 2024-05-22 14:29:52
 * @LastEditors: kasuie
 * @LastEditTime: 2024-06-27 18:00:29
 * @Description:
 */
"use client";
import type { SubTitleConfig } from "@/config/config";
import { clsx } from "@kasuie/utils";
import { memo, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { TextUpView } from "../ui/transition/TextUpView";

type TextProps = SubTitleConfig & { motions?: object };
type Quote = { hitokoto: string; from?: string };

// 打字时只更新正文，避免每个字符都重建来源的逐字动画。
const QuoteSource = memo(TextUpView);

export function TextEffect({ text, ...props }: TextProps & { text?: string }) {
  if (!text) return null;
  // 普通文案直接参与服务端渲染。一言地址变化时，销毁旧请求和打字进度。
  if (text.includes("hitokoto") && text.includes("http")) {
    return <Hitokoto key={text} url={text} {...props} />;
  }
  return <Caption subTitle={text} {...props} />;
}

function Hitokoto({ url, ...props }: TextProps & { url: string }) {
  const { typing, loopTyping, typingGap = 10, motions } = props;
  const [quote, setQuote] = useState<Quote | null>();
  const [visible, setVisible] = useState("");
  const animate = !!quote && !!typing;
  const hold =
    animate && loopTyping ? Math.max(Number(typingGap) || 0, 3) * 1000 : 0;

  useEffect(() => {
    if (quote === null || (quote && !animate)) return;
    const controller = new AbortController();
    const { signal } = controller;
    let timer: number;

    // 每次只等待一个请求或一次定时回调。下一句就绪后再清空当前句。
    async function load() {
      timer = window.setTimeout(() => {
        controller.abort();
        if (!quote) setQuote(null);
      }, 10000);
      try {
        const response = await fetch(url, { signal, cache: "no-store" });
        const data = response.ok ? await response.json() : null;
        if (signal.aborted) return;
        window.clearTimeout(timer);
        if (typeof data?.hitokoto !== "string" || !data.hitokoto.trim()) {
          if (!quote) setQuote(null);
          return;
        }
        const next: Quote = {
          hitokoto: data.hitokoto,
          from: typeof data.from === "string" ? data.from : undefined,
        };
        if (!quote) {
          setQuote(next);
          return;
        }

        const letters = Array.from(quote.hitokoto);
        const erase = () => {
          letters.pop();
          setVisible(letters.join(""));
          timer = letters.length
            ? window.setTimeout(erase, 50)
            : window.setTimeout(() => setQuote(next), 3000);
        };
        timer = window.setTimeout(erase, hold);
      } catch {
        window.clearTimeout(timer);
        if (!signal.aborted && !quote) setQuote(null);
      }
    }

    if (!quote) {
      // 延后到下一轮事件循环，避免开发环境 Strict Mode 重复发起请求。
      timer = window.setTimeout(load, 0);
    } else {
      const letters = Array.from(quote.hitokoto);
      let length = 0;
      let value = "";
      const write = () => {
        value += letters[length++];
        setVisible(value);
        if (length < letters.length) timer = window.setTimeout(write, 200);
        else if (hold) load();
      };
      write();
    }

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [url, quote, animate, hold]);

  if (quote === null) return null;
  if (!quote) {
    return (
      <motion.div className="z-[1] min-h-[30px]" {...motions}>
        ...
      </motion.div>
    );
  }

  return (
    <Caption
      {...props}
      subTitle={typing ? visible : quote.hitokoto}
      quote={quote}
    />
  );
}

function Caption({
  subTitle,
  quote,
  heart = true,
  showFrom = true,
  shadow = false,
  typing = false,
  loading = false,
  typingCursor = true,
  gapDelay = 0.05,
  motions = {},
}: TextProps & { subTitle: string; quote?: Quote }) {
  const complete = !quote || subTitle === quote.hitokoto;
  const delay = (quote?.hitokoto.length ?? 0) * gapDelay;

  return (
    <motion.div
      className={clsx(
        `k-words-hearts relative z-[1] mx-4 min-h-[30px] text-center text-[20px] text-home-ink sm:mx-0`,
        {
          "mb-3": showFrom && typing,
        }
      )}
      style={{
        textShadow: shadow ? "2px 2px 1px skyblue" : "",
      }}
      {...motions}
    >
      <TextUpView
        className="inline-block"
        appear={loading === "wave" && !typing}
        eachDelay={gapDelay}
      >
        {subTitle}
      </TextUpView>
      {typingCursor && typing ? (
        <span className="animate-[mio-pulse_.7s_infinite]">|</span>
      ) : null}
      {heart && (
        <motion.span
          className={clsx(
            `absolute right-[-10px] top-[30%] h-[6px] w-[6px] rotate-[75deg] bg-[#cc2a5d] opacity-100 before:absolute before:left-0 before:top-0 before:h-full before:w-full before:translate-x-[-50%] before:rounded-[100px] before:bg-[#cc2a5d] before:content-[''] after:absolute after:left-0 after:top-0 after:h-full after:w-full after:translate-y-[-50%] after:rounded-[100px] after:bg-[#cc2a5d] after:content-['']`,
            {
              "!opacity-0": !complete,
            }
          )}
          initial={{ opacity: 0.001 }}
          animate={{
            opacity: 1,
            transition: {
              duration: 0.1,
              delay: loading === "wave" ? delay : 0,
            },
          }}
        ></motion.span>
      )}
      {showFrom && quote?.from ? (
        <QuoteSource
          appear={loading === "wave"}
          eachDelay={gapDelay}
          initialDelay={delay}
          className={clsx(
            "absolute bottom-[-20px] left-0 right-0 flex scale-75 justify-center text-xs opacity-0 duration-500 ease-in-out md:bottom-[calc(-100%+12px)]",
            {
              "!scale-100 !opacity-100": complete,
            }
          )}
        >
          {`《${quote.from}》`}
        </QuoteSource>
      ) : null}
    </motion.div>
  );
}
