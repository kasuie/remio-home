import { readFile, rename, unlink, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { join } from "node:path";
import type { AppConfig } from "../config/config";
import { defaultAppConfig } from "../config/defaults";
import { normalizeSiteIcons } from "../config/site-icons";
import { configError } from "../config/validate";

const configPath = join(
  process.env.CONFIG_DIR || join(process.cwd(), "src", "config"),
  "config.json"
);

export async function getConfig(strict = false): Promise<AppConfig> {
  try {
    let config: AppConfig | null;
    if (process.env.PG_DATABASE_URL) {
      // 只有配置了数据库才加载驱动，文件部署无需创建连接池。
      const { service } = await import("./service");
      config = await service.getConfigByVer();
      if (!config) return defaultAppConfig;
    } else {
      const text = await readFile(configPath, "utf8");
      // 首次部署可能只创建了空文件。此时先显示默认主页，等用户主动保存。
      config = text.trim() ? JSON.parse(text.trim()) : defaultAppConfig;
    }
    const error = configError(config);
    if (error || !config) throw new Error(error);
    return normalizeSiteIcons(config);
  } catch (error) {
    // 下载失败要明确报错，不能让用户把示例误当成备份。读取失败也不回写原文件。
    if (strict) throw error;
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
      console.error(
        "无法读取主页配置，暂时显示默认主页",
        (error as Error).name
      );
    }
    return defaultAppConfig;
  }
}

// 返回保存后的完整配置，方便编辑器同步数据库保留的字段。
export async function setConfig(input: AppConfig): Promise<AppConfig | null> {
  try {
    const config = normalizeSiteIcons(input);
    if (process.env.PG_DATABASE_URL) {
      const { service } = await import("./service");
      return await service.upsertConfig({ ...config, version: "latest" });
    }
    // 先在同一目录写完，再一次性替换。此时访问主页只会读到一份完整的配置。
    const temporary = configPath + "." + randomUUID() + ".tmp";
    try {
      await writeFile(temporary, JSON.stringify(config, null, 2), {
        flag: "wx",
      });
      await rename(temporary, configPath);
      return config;
    } catch (error) {
      await unlink(temporary).catch(() => {});
      throw error;
    }
  } catch (error) {
    console.error("保存主页配置失败", (error as NodeJS.ErrnoException).code);
    return null;
  }
}
