import { TextUpView } from "../ui/transition/TextUpView";
import type { SubTitleConfig } from "@/config/config";

export function HoriTextEffect({
  content,
  desc,
  gapDelay = 0.05,
  loading,
}: SubTitleConfig) {
  // 文案和每行延迟都能从配置直接算出，服务端即可生成首屏内容。
  const headings = content ? content.split(";") : [];
  const lines = headings.concat(desc ? desc.split(";") : []);
  // 每行紧跟上一行播完的时间，避免在渲染回调中修改共享变量。
  const delays = [0];
  for (let i = 1; i < lines.length; i++) {
    delays.push(delays[i - 1] + lines[i - 1].length * gapDelay);
  }
  return (
    <div className="relative z-[1] max-w-2xl text-home-ink">
      {lines.map((text, index) => {
        const heading = index < headings.length;
        return (
          <TextUpView
            key={index}
            rootAs={heading ? "h1" : "p"}
            as="span"
            className={
              heading
                ? "mb-6 text-2xl leading-relaxed md:text-3xl md:leading-loose"
                : "text-sm leading-relaxed opacity-80"
            }
            appear={!!loading && loading !== "none" && !!gapDelay}
            initialDelay={delays[index]}
            eachDelay={gapDelay}
          >
            {text}
          </TextUpView>
        );
      })}
    </div>
  );
}
