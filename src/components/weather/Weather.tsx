/*
 * @Author: kasuie
 * @Date: 2024-08-17 14:10:21
 * @LastEditors: kasuie
 * @LastEditTime: 2024-08-17 21:29:04
 * @Description:
 */
"use client";
import { useEffect, useState } from "react";
import request from "@/lib/fetch";
import {
  SunFill,
  CloudSun,
  CloudSunRain,
  CloudMoon,
  CloudMoonRain,
} from "@kasuie/icon";

export const Weather = ({ size = 18 }: { size: number }) => {
  const [weatherInfo, setWeatherInfo] = useState<Record<string, string>>();

  const renderIcon = (weather: string) => {
    const props = {
      size,
      color: "currentColor",
    };
    const hours = new Date().getHours();
    if (["多云"].includes(weather)) {
      return hours < 19 && hours > 6 ? (
        <CloudSun {...props} />
      ) : (
        <CloudMoon {...props} />
      );
    } else if (["雨"].includes(weather)) {
      return hours < 19 && hours > 6 ? (
        <CloudSunRain {...props} />
      ) : (
        <CloudMoonRain {...props} />
      );
    } else {
      return hours < 19 && hours > 6 ? (
        <SunFill {...props} />
      ) : (
        <CloudMoon {...props} />
      );
    }
  };

  useEffect(() => {
    let active = true;
    // 天气是可选信息，请求失败或离开主页后无需再更新页面。
    request
      .get("/api/weather")
      .then((res) => {
        if (active && res.success) setWeatherInfo(res.data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  if (!weatherInfo) return null;

  return (
    <div className="mio-control fixed right-4 top-4 z-10 flex select-none items-center gap-2 rounded-md px-2 py-1">
      <div className="flex items-center">
        <span className="text-xs">
          {weatherInfo?.city && weatherInfo?.city.replace("市", "")}
        </span>
        <span>·</span>
        <span className="text-xs">
          {weatherInfo?.temperature}
          <sup>℃</sup>{" "}
        </span>
      </div>
      {weatherInfo && renderIcon(weatherInfo.weather)}
    </div>
  );
};
