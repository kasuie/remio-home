/*
 * @Author: kasuie
 * @Date: 2024-05-25 21:20:01
 * @LastEditors: kasuie
 * @LastEditTime: 2025-04-17 17:41:38
 * @Description:
 */
import { getConfig, setConfig } from "@/lib/config";
import { configError } from "@/config/validate";
import { Decrypt } from "@/lib/utils";
import { NextRequest, NextResponse } from "next/server";

export const revalidate = 0;

export const GET = async (req: NextRequest) => {
  const accessToken = req.cookies.get("accessToken");
  if (accessToken) {
    const config = await getConfig();
    return NextResponse.json({
      data: config,
      success: true,
      message: "success",
    });
  } else {
    return NextResponse.json({
      data: null,
      success: false,
      message: "fail",
    });
  }
};

export const POST = async (req: NextRequest) => {
  const accessToken = req.cookies.get("accessToken");
  if (accessToken?.value) {
    const password = Decrypt(accessToken.value, process.env.PASSWORD);
    if (password === process.env.PASSWORD) {
      const data = await req.json().catch(() => null);
      const message = configError(data, true);
      if (message) {
        return NextResponse.json({ data: false, success: false, message });
      }
      const saved = await setConfig(data);
      const success = saved !== null;
      // 导入时编辑器需要最新内容。普通保存保持原来的布尔返回值。
      const returnConfig = req.nextUrl.searchParams.get("returnConfig") === "1";
      return NextResponse.json({
        data: returnConfig && saved ? saved : success,
        success,
        message: success ? "success" : "保存失败，可能是没有写入权限",
      });
    } else {
      return NextResponse.json({
        data: 1,
        success: false,
        message: "fail，auth error",
      });
    }
  }
  return NextResponse.json({
    data: 0,
    success: false,
    message: "fail",
  });
};
