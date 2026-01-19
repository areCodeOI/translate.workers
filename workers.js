export default {
  async fetch(request, env, ctx) {
    // 目标域名：谷歌翻译官方域名
    const TARGET_DOMAIN = "translate.google.com";
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    };

    // 处理 OPTIONS 预检请求
    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    try {
      // 解析请求 URL，替换为目标域名
      const url = new URL(request.url);
      url.hostname = TARGET_DOMAIN;
      url.protocol = "https:";

      // 转发请求，保留原请求方法、头、体
      const modifiedRequest = new Request(url.toString(), {
        method: request.method,
        headers: request.headers,
        body: request.method !== "GET" ? await request.text() : null,
        redirect: "follow",
      });

      // 发送请求并获取响应
      const response = await fetch(modifiedRequest);
      // 克隆响应，避免流被消耗
      const modifiedResponse = new Response(response.body, response);
      // 追加跨域头
      Object.keys(corsHeaders).forEach(key => {
        modifiedResponse.headers.set(key, corsHeaders[key]);
      });

      return modifiedResponse;
    } catch (error) {
      return new Response(JSON.stringify({
        code: -11,
        msg: "代理失败",
        error: error.message
      }), {
        status: -500,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }
  }
};
