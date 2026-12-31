/*
 * @Author: kasuie
 * @Date: 2025-04-17 10:34:15
 * @LastEditors: kasuie
 * @LastEditTime: 2025-04-17 18:19:12
 * @Description:
 */
import { pg } from "./db";
import type { AppConfig } from "../config/config";
import { defaultAppConfig } from "../config/defaults";

const TableName = "app_config";

export class AppConfigService {
  private syncing?: Promise<void>;

  private async queryConfig(
    sql: string,
    values: unknown[]
  ): Promise<AppConfig | null> {
    const run = async () =>
      (await pg.query<AppConfig>(sql, values)).rows[0] ?? null;
    try {
      return await run();
    } catch (error) {
      // 旧表缺列时，读取可能成功，直到写入新字段才会报错。补齐表结构后只重试一次。
      const code = (error as NodeJS.ErrnoException).code;
      if (code !== "42703" && code !== "42P01") throw error;
      await this.syncTable(code === "42P01");
      return run();
    }
  }

  /**
   * 根据版本获取配置
   * PostgreSQL 驱动会把 JSONB 列直接转换为对象。
   * @param ver 指定版本
   * @returns
   */
  async getConfigByVer(ver: string = "latest"): Promise<AppConfig | null> {
    return this.queryConfig(
      `SELECT * FROM ${TableName} WHERE version = $1 LIMIT 1`,
      [ver]
    );
  }

  /**
   * 更新或新增数据
   * @param config 数据
   */
  async upsertConfig(config: Record<string, any>) {
    const converted = onConvert(config, "stringify");
    const keys = Object.keys(converted);
    const columns = keys.map((col) => `"${col}"`).join(", ");
    const placeholders = keys.map((_, i) => `$${i + 1}`).join(", ");
    const updateFields = keys
      .map((col) => `"${col}" = EXCLUDED."${col}"`)
      .join(", ");

    const values = keys.map((col) => converted[col]);

    // 上传的文件可能省略布局等字段。让数据库直接返回合并后的整行，省去额外查询。
    const sql = `
      INSERT INTO ${TableName} (${columns})
      VALUES (${placeholders})
      ON CONFLICT (version)
      DO UPDATE SET ${updateFields}, updated_at = now()
      RETURNING *;
    `;

    return this.queryConfig(sql, values);
  }

  private syncTable(create: boolean) {
    // 首次访问时，主页和 PWA 清单可能同时请求配置。让它们等待同一次建表完成。
    this.syncing ??= this.updateSchema(create).finally(() => {
      this.syncing = undefined;
    });
    return this.syncing;
  }

  private async updateSchema(create: boolean) {
    const columns = {
      id: "SERIAL PRIMARY KEY",
      ...onConvert(defaultAppConfig),
      version: "TEXT",
      remark: "TEXT",
      created_at: "TIMESTAMP DEFAULT now()",
      updated_at: "TIMESTAMP DEFAULT now()",
    };
    if (create) {
      // 检查表是否存在
      const tableExists = await pg.query(
        `SELECT to_regclass($1) IS NOT NULL AS exists`,
        [TableName]
      );
      if (!tableExists.rows[0].exists) {
        // 如果表不存在就直接创建
        const createSQL = `CREATE TABLE ${TableName} (${Object.entries(columns)
          .map(([key, type]) => `"${key}" ${type}`)
          .join(", ")})`;
        await pg.query(createSQL);
        await pg.query(
          `CREATE UNIQUE INDEX IF NOT EXISTS unique_version ON ${TableName}(version);`
        );
        console.log(`[✓] Created table '${TableName}'`);
        return;
      }
    }

    // 获取当前表字段
    const result = await pg.query(
      `SELECT column_name FROM information_schema.columns WHERE table_name = $1`,
      [TableName]
    );
    const existingColumns = result.rows.map((row) => row.column_name);

    // 找出缺少的字段，进行同步
    const alterStatements = Object.entries(columns)
      .filter(([column]) => !existingColumns.includes(column))
      .map(
        ([column, type]) =>
          `ALTER TABLE ${TableName} ADD COLUMN "${column}" ${type};`
      );

    for (const stmt of alterStatements) {
      await pg.query(stmt);
      console.log(`[+] Added column: ${stmt}`);
    }
    console.log(`[✓] Synced '${TableName}' structure`);
  }
}

export const onConvert = (
  appConfig: Record<string, any>,
  key: string = "sql"
) => {
  const tempConfig: Record<string, any> = defaultAppConfig;
  return Object.keys(appConfig || {})?.reduce(
    (prev: Record<string, any>, curr: string) => {
      const type = mapTypeScriptTypeToSQL(
        // 按列类型序列化，旧版纯文字页脚同样要作为合法的 JSONB 保存。
        Object.hasOwn(tempConfig, curr)
          ? typeof tempConfig[curr]
          : typeof appConfig[curr]
      );
      if (key === "sql") {
        prev[curr] = type;
      } else if (
        (key === "stringify" || key === "parse") &&
        // 备份中可能带有原数据库的主键和时间戳，这些字段由当前数据库维护。
        (Object.hasOwn(tempConfig, curr) ||
          curr === "version" ||
          curr === "remark")
      ) {
        if (type === "JSONB") {
          prev[curr] = JSON[key]?.(appConfig[curr]) || null;
        } else {
          prev[curr] = appConfig[curr];
        }
      }
      return prev;
    },
    {}
  );
};

const mapTypeScriptTypeToSQL = (type: string): string => {
  switch (type) {
    case "string":
      return "TEXT";
    case "number":
      return "INTEGER";
    case "boolean":
      return "BOOLEAN";
    case "object":
      return "JSONB";
    default:
      return "JSONB";
  }
};

export const service = new AppConfigService();
