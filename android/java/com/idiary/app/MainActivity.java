package com.idiary.app;

import android.Manifest;
import android.app.Activity;
import android.content.ClipData;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.webkit.GeolocationPermissions;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;

import java.io.BufferedReader;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.InetAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.net.SocketTimeoutException;
import java.net.URL;
import java.net.URLDecoder;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

import org.json.JSONArray;
import org.json.JSONObject;

public class MainActivity extends Activity {
    private static final String ASSET_HOST = "appassets.local";
    private static final String START_URL = "https://" + ASSET_HOST + "/index.html";
    private static final int FILE_CHOOSER = 412;
    private static final int LOCATION_REQUEST = 413;

    private WebView webView;
    private ValueCallback<Uri[]> filePathCallback;
    private GeolocationPermissions.Callback geoCallback;
    private String geoOrigin;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        Window window = getWindow();
        int paper = Color.parseColor("#F3EDE2");
        window.setStatusBarColor(paper);
        window.setNavigationBarColor(paper);
        window.getDecorView().setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(paper);
        webView = new WebView(this);
        webView.setBackgroundColor(paper);
        root.addView(webView, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT));
        setContentView(root);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(true);
        settings.setGeolocationEnabled(true);
        settings.setLoadsImagesAutomatically(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setSupportZoom(false);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);
        settings.setTextZoom(100);
        if (Build.VERSION.SDK_INT >= 29) {
            settings.setForceDark(WebSettings.FORCE_DARK_OFF);
        }
        webView.setOverScrollMode(View.OVER_SCROLL_NEVER);
        webView.setVerticalScrollBarEnabled(false);
        webView.setHorizontalScrollBarEnabled(false);
        webView.setWebContentsDebuggingEnabled(false);
        webView.addJavascriptInterface(new NativeBridge(), "IdiaryNative");
        webView.setWebViewClient(new LocalClient());
        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (filePathCallback != null) {
                    filePathCallback.onReceiveValue(null);
                }
                filePathCallback = callback;
                try {
                    Intent intent = params.createIntent();
                    intent.addCategory(Intent.CATEGORY_OPENABLE);
                    if (params.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE) {
                        intent.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
                    }
                    startActivityForResult(Intent.createChooser(intent, "idiary"), FILE_CHOOSER);
                    return true;
                } catch (Exception error) {
                    filePathCallback = null;
                    Toast.makeText(MainActivity.this, "无法打开文件选择器", Toast.LENGTH_SHORT).show();
                    return false;
                }
            }

            @Override
            public void onGeolocationPermissionsShowPrompt(String origin, GeolocationPermissions.Callback callback) {
                boolean granted = checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED
                        || checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED;
                if (granted) {
                    callback.invoke(origin, true, false);
                    return;
                }
                geoCallback = callback;
                geoOrigin = origin;
                requestPermissions(new String[]{
                        Manifest.permission.ACCESS_FINE_LOCATION,
                        Manifest.permission.ACCESS_COARSE_LOCATION
                }, LOCATION_REQUEST);
            }
        });

        webView.loadUrl(START_URL);
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        if (requestCode == FILE_CHOOSER) {
            if (filePathCallback != null) {
                Uri[] results = null;
                if (resultCode == RESULT_OK && data != null) {
                    ClipData clip = data.getClipData();
                    if (clip != null && clip.getItemCount() > 0) {
                        results = new Uri[clip.getItemCount()];
                        for (int i = 0; i < clip.getItemCount(); i++) {
                            results[i] = clip.getItemAt(i).getUri();
                        }
                    } else if (data.getData() != null) {
                        results = new Uri[]{data.getData()};
                    }
                }
                filePathCallback.onReceiveValue(results);
                filePathCallback = null;
            }
            return;
        }
        super.onActivityResult(requestCode, resultCode, data);
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        if (requestCode == LOCATION_REQUEST) {
            boolean granted = false;
            if (grantResults != null) {
                for (int result : grantResults) {
                    if (result == PackageManager.PERMISSION_GRANTED) {
                        granted = true;
                        break;
                    }
                }
            }
            if (geoCallback != null) {
                geoCallback.invoke(geoOrigin, granted, false);
                geoCallback = null;
                geoOrigin = null;
            }
            return;
        }
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
    }

    @Override
    public void onBackPressed() {
        if (webView == null) {
            super.onBackPressed();
            return;
        }
        webView.evaluateJavascript(
                "(function(){try{return window.idiaryNativeBack?window.idiaryNativeBack():false;}catch(e){return false;}})()",
                value -> {
                    if (!"true".equals(value)) {
                        if (webView.canGoBack()) {
                            webView.goBack();
                        } else {
                            finish();
                        }
                    }
                });
    }

    @Override
    protected void onDestroy() {
        if (webView != null) {
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }

    private class LocalClient extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            Uri uri = request.getUrl();
            if (uri != null && ASSET_HOST.equals(uri.getHost())) {
                return serveAsset(uri.getPath(), request);
            }
            return null;
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            Uri uri = request.getUrl();
            if (uri == null) return false;
            String host = uri.getHost() == null ? "" : uri.getHost();
            if (ASSET_HOST.equals(host)) return false;
            String scheme = uri.getScheme() == null ? "" : uri.getScheme();
            if ("http".equals(scheme) || "https".equals(scheme) || "mailto".equals(scheme)) {
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, uri));
                } catch (Exception error) {
                    Toast.makeText(MainActivity.this, "无法打开链接", Toast.LENGTH_SHORT).show();
                }
                return true;
            }
            return false;
        }
    }

    private WebResourceResponse serveAsset(String rawPath, WebResourceRequest request) {
        String path = rawPath == null ? "/" : rawPath;
        if (path.equals("/") || path.isEmpty()) path = "/index.html";
        try {
            path = URLDecoder.decode(path, "UTF-8");
        } catch (Exception ignored) {
        }
        if (path.contains("..")) {
            return textResponse("Not found");
        }
        String relative = "www/" + (path.startsWith("/") ? path.substring(1) : path);
        String mime = mimeFor(path);
        try {
            if (mime.startsWith("audio/")) {
                byte[] data;
                try (InputStream stream = getAssets().open(relative)) {
                    data = readAllBytes(stream);
                }
                Map<String, String> headers = new HashMap<>();
                headers.put("Accept-Ranges", "bytes");
                String range = null;
                if (request != null) {
                    for (Map.Entry<String, String> entry : request.getRequestHeaders().entrySet()) {
                        if ("range".equalsIgnoreCase(entry.getKey())) {
                            range = entry.getValue();
                            break;
                        }
                    }
                }
                if (range != null && range.startsWith("bytes=")) {
                    String spec = range.substring(6).split(",")[0].trim();
                    String[] parts = spec.split("-", 2);
                    int start = 0;
                    int end = data.length - 1;
                    try {
                        if (!parts[0].isEmpty()) start = Integer.parseInt(parts[0]);
                        if (parts.length > 1 && !parts[1].isEmpty()) end = Integer.parseInt(parts[1]);
                    } catch (NumberFormatException ignored) {
                    }
                    if (start < 0) start = 0;
                    if (end >= data.length) end = data.length - 1;
                    if (start > end) {
                        return new WebResourceResponse(mime, "UTF-8", 416, "Range Not Satisfiable", headers, new ByteArrayInputStream(new byte[0]));
                    }
                    int length = end - start + 1;
                    headers.put("Content-Range", "bytes " + start + "-" + end + "/" + data.length);
                    headers.put("Content-Length", String.valueOf(length));
                    return new WebResourceResponse(mime, "UTF-8", 206, "Partial Content", headers,
                            new ByteArrayInputStream(data, start, length));
                }
                headers.put("Content-Length", String.valueOf(data.length));
                return new WebResourceResponse(mime, "UTF-8", 200, "OK", headers, new ByteArrayInputStream(data));
            }
            InputStream stream = getAssets().open(relative);
            return new WebResourceResponse(mime, "UTF-8", stream);
        } catch (IOException error) {
            return textResponse("Not found");
        }
    }

    private byte[] readAllBytes(InputStream stream) throws IOException {
        ByteArrayOutputStream output = new ByteArrayOutputStream();
        byte[] buffer = new byte[8192];
        int read;
        while ((read = stream.read(buffer)) != -1) {
            output.write(buffer, 0, read);
        }
        return output.toByteArray();
    }

    private WebResourceResponse textResponse(String message) {
        byte[] bytes = message.getBytes(StandardCharsets.UTF_8);
        return new WebResourceResponse("text/plain", "UTF-8", new ByteArrayInputStream(bytes));
    }

    private String mimeFor(String path) {
        String lower = path.toLowerCase(Locale.ROOT);
        if (lower.endsWith(".html")) return "text/html";
        if (lower.endsWith(".css")) return "text/css";
        if (lower.endsWith(".js")) return "application/javascript";
        if (lower.endsWith(".json")) return "application/json";
        if (lower.endsWith(".webmanifest")) return "application/manifest+json";
        if (lower.endsWith(".png")) return "image/png";
        if (lower.endsWith(".svg")) return "image/svg+xml";
        if (lower.endsWith(".woff2")) return "font/woff2";
        if (lower.endsWith(".woff")) return "font/woff";
        if (lower.endsWith(".ogg") || lower.endsWith(".oga")) return "audio/ogg";
        if (lower.endsWith(".mp3")) return "audio/mpeg";
        if (lower.endsWith(".wav")) return "audio/wav";
        if (lower.endsWith(".m4a") || lower.endsWith(".aac")) return "audio/mp4";
        if (lower.endsWith(".flac")) return "audio/flac";
        return "application/octet-stream";
    }

    private void notifyDeepSeek(String requestId, boolean ok, String text) {
        if (webView == null || requestId == null) return;
        final String js = "window.idiaryDeepSeekResult&&window.idiaryDeepSeekResult("
                + JSONObject.quote(requestId) + "," + (ok ? "true" : "false") + ","
                + JSONObject.quote(text == null ? "" : text) + ");";
        runOnUiThread(() -> {
            if (webView != null) webView.evaluateJavascript(js, null);
        });
    }

    private class NativeBridge {
        @JavascriptInterface
        public void saveFile(String filename, String mime, String base64) {
            try {
                String safeName = filename == null ? "idiary-export" : filename.replaceAll("[\\\\/:*?\"<>|\\r\\n]", "_");
                if (safeName.trim().isEmpty()) safeName = "idiary-export";
                final String shownName = safeName;
                String safeMime = mime == null || mime.trim().isEmpty()
                        ? "application/octet-stream" : mime;
                byte[] data = Base64.decode(base64 == null ? "" : base64, Base64.DEFAULT);
                if (data.length == 0) throw new IOException("Empty file");

                ContentValues values = new ContentValues();
                values.put(MediaStore.MediaColumns.DISPLAY_NAME, safeName);
                values.put(MediaStore.MediaColumns.MIME_TYPE, safeMime);
                values.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/idiary");
                values.put(MediaStore.MediaColumns.IS_PENDING, 1);

                ContentResolver resolver = getContentResolver();
                Uri item = resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
                if (item == null) throw new IOException("No MediaStore item");

                try (OutputStream output = resolver.openOutputStream(item)) {
                    if (output == null) throw new IOException("No output stream");
                    output.write(data);
                    output.flush();
                }

                ContentValues done = new ContentValues();
                done.put(MediaStore.MediaColumns.IS_PENDING, 0);
                resolver.update(item, done, null, null);
                runOnUiThread(() -> Toast.makeText(
                        MainActivity.this,
                        "已保存到 下载/idiary/" + shownName,
                        Toast.LENGTH_LONG).show());
            } catch (Exception error) {
                android.util.Log.e("idiary", "saveFile failed", error);
                runOnUiThread(() -> Toast.makeText(
                        MainActivity.this, "文件保存失败", Toast.LENGTH_LONG).show());
            }
        }

        @JavascriptInterface
        public void downloadFile(String filename, String mime, String base64) {
            String safeName = filename == null ? "idiary-export" : filename.replaceAll("[\\/:*?\"<>|\r\n]", "_");
            if (safeName.trim().isEmpty()) safeName = "idiary-export";
            final String finalName = safeName;
            final String finalMime = mime == null || mime.trim().isEmpty() ? "application/octet-stream" : mime;
            final byte[] data;
            try {
                data = Base64.decode(base64 == null ? "" : base64, Base64.DEFAULT);
                if (data.length == 0) throw new IOException("Empty file");
            } catch (Exception error) {
                android.util.Log.e("idiary", "downloadFile decode failed", error);
                runOnUiThread(() -> Toast.makeText(MainActivity.this, "文件保存失败", Toast.LENGTH_LONG).show());
                return;
            }
            new Thread(() -> {
                ServerSocket server = null;
                try {
                    server = new ServerSocket(0, 4, InetAddress.getByName("127.0.0.1"));
                    server.setSoTimeout(30000);
                    final int port = server.getLocalPort();
                    final String encodedName = URLEncoder.encode(finalName, "UTF-8").replace("+", "%20");
                    final String url = "http://127.0.0.1:" + port + "/" + encodedName;
                    final ServerSocket activeServer = server;
                    runOnUiThread(() -> {
                        try {
                            Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
                            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                            startActivity(intent);
                        } catch (Exception error) {
                            android.util.Log.w("idiary", "browser download launch failed", error);
                            try {
                                activeServer.close();
                            } catch (IOException ignored) {
                            }
                            saveFile(finalName, finalMime, base64);
                        }
                    });
                    try (Socket socket = server.accept()) {
                        BufferedReader reader = new BufferedReader(
                                new InputStreamReader(socket.getInputStream(), StandardCharsets.ISO_8859_1));
                        String requestLine = reader.readLine();
                        String method = requestLine == null ? "GET" : requestLine.split(" ")[0];
                        String line;
                        while ((line = reader.readLine()) != null && !line.isEmpty()) {
                            // Consume request headers.
                        }
                        String asciiName = finalName.replaceAll("[^\\x20-\\x7E]", "_");
                        String headers = "HTTP/1.1 200 OK\r\n"
                                + "Content-Type: " + finalMime + "\r\n"
                                + "Content-Length: " + data.length + "\r\n"
                                + "Content-Disposition: attachment; filename=\"" + asciiName
                                + "\"; filename*=UTF-8''" + encodedName + "\r\n"
                                + "Cache-Control: no-store\r\n"
                                + "Connection: close\r\n\r\n";
                        OutputStream output = socket.getOutputStream();
                        output.write(headers.getBytes(StandardCharsets.UTF_8));
                        if (!"HEAD".equalsIgnoreCase(method)) {
                            output.write(data);
                        }
                        output.flush();
                    }
                } catch (SocketTimeoutException timeout) {
                    android.util.Log.w("idiary", "download server timed out");
                } catch (Exception error) {
                    android.util.Log.e("idiary", "download server failed", error);
                } finally {
                    if (server != null) {
                        try {
                            server.close();
                        } catch (IOException ignored) {
                        }
                    }
                }
            }).start();
        }

        @JavascriptInterface
        public void deepseekSummary(String apiKey, String model, String systemPrompt, String userPrompt, String requestId) {
            if (apiKey == null || apiKey.trim().isEmpty()) {
                notifyDeepSeek(requestId, false, "缺少 API 密钥");
                return;
            }
            final String key = apiKey.trim();
            final String chosenModel = model == null || model.trim().isEmpty() ? "deepseek-chat" : model.trim();
            final String system = systemPrompt == null ? "" : systemPrompt;
            final String user = userPrompt == null ? "" : userPrompt;
            final String id = requestId == null ? "ai" : requestId;
            new Thread(() -> {
                HttpURLConnection connection = null;
                try {
                    URL url = new URL("https://api.deepseek.com/chat/completions");
                    connection = (HttpURLConnection) url.openConnection();
                    connection.setRequestMethod("POST");
                    connection.setConnectTimeout(20000);
                    connection.setReadTimeout(120000);
                    connection.setDoOutput(true);
                    connection.setRequestProperty("Content-Type", "application/json; charset=utf-8");
                    connection.setRequestProperty("Authorization", "Bearer " + key);

                    JSONArray messages = new JSONArray();
                    messages.put(new JSONObject().put("role", "system").put("content", system));
                    messages.put(new JSONObject().put("role", "user").put("content", user));
                    JSONObject body = new JSONObject()
                            .put("model", chosenModel)
                            .put("messages", messages)
                            .put("temperature", 0.65)
                            .put("max_tokens", 900)
                            .put("stream", false);
                    byte[] payload = body.toString().getBytes("UTF-8");
                    try (OutputStream output = connection.getOutputStream()) {
                        output.write(payload);
                    }

                    int code = connection.getResponseCode();
                    InputStream stream = code >= 200 && code < 300
                            ? connection.getInputStream() : connection.getErrorStream();
                    StringBuilder response = new StringBuilder();
                    if (stream != null) {
                        try (BufferedReader reader = new BufferedReader(new InputStreamReader(stream, "UTF-8"))) {
                            String line;
                            while ((line = reader.readLine()) != null) response.append(line);
                        }
                    }
                    String raw = response.toString();
                    if (code < 200 || code >= 300) {
                        String message = "HTTP " + code;
                        try {
                            JSONObject parsed = new JSONObject(raw);
                            if (parsed.has("error")) {
                                Object error = parsed.get("error");
                                if (error instanceof JSONObject) {
                                    String detail = ((JSONObject) error).optString("message", "");
                                    if (!detail.isEmpty()) message = detail;
                                }
                            }
                        } catch (Exception ignored) {
                        }
                        notifyDeepSeek(id, false, message);
                        return;
                    }
                    JSONObject parsed = new JSONObject(raw);
                    JSONArray choices = parsed.optJSONArray("choices");
                    if (choices == null || choices.length() == 0) {
                        notifyDeepSeek(id, false, "没有返回总结");
                        return;
                    }
                    JSONObject message = choices.getJSONObject(0).optJSONObject("message");
                    String text = message == null ? "" : message.optString("content", "");
                    if (text == null || text.trim().isEmpty()) {
                        notifyDeepSeek(id, false, "没有返回总结");
                    } else {
                        notifyDeepSeek(id, true, text.trim());
                    }
                } catch (Exception error) {
                    android.util.Log.e("idiary", "deepseek request failed", error);
                    notifyDeepSeek(id, false, "网络连接失败");
                } finally {
                    if (connection != null) connection.disconnect();
                }
            }).start();
        }

        @JavascriptInterface
        public void deepseekRequest(String apiKey, String requestJson, String requestId) {
            if (apiKey == null || apiKey.trim().isEmpty()) {
                notifyDeepSeek(requestId, false, "缺少 API 密钥");
                return;
            }
            final String key = apiKey.trim();
            final String id = requestId == null ? "ai" : requestId;
            final JSONObject body;
            try {
                body = new JSONObject(requestJson == null ? "{}" : requestJson);
            } catch (Exception error) {
                notifyDeepSeek(id, false, "请求内容无效");
                return;
            }
            new Thread(() -> {
                HttpURLConnection connection = null;
                try {
                    URL url = new URL("https://api.deepseek.com/chat/completions");
                    connection = (HttpURLConnection) url.openConnection();
                    connection.setRequestMethod("POST");
                    connection.setConnectTimeout(20000);
                    connection.setReadTimeout(120000);
                    connection.setDoOutput(true);
                    connection.setRequestProperty("Content-Type", "application/json; charset=utf-8");
                    connection.setRequestProperty("Authorization", "Bearer " + key);

                    byte[] payload = body.toString().getBytes("UTF-8");
                    try (OutputStream output = connection.getOutputStream()) {
                        output.write(payload);
                    }

                    int code = connection.getResponseCode();
                    InputStream stream = code >= 200 && code < 300
                            ? connection.getInputStream() : connection.getErrorStream();
                    StringBuilder response = new StringBuilder();
                    if (stream != null) {
                        try (BufferedReader reader = new BufferedReader(new InputStreamReader(stream, "UTF-8"))) {
                            String line;
                            while ((line = reader.readLine()) != null) response.append(line);
                        }
                    }
                    String raw = response.toString();
                    if (code < 200 || code >= 300) {
                        String message = "HTTP " + code;
                        try {
                            JSONObject parsed = new JSONObject(raw);
                            if (parsed.has("error")) {
                                Object error = parsed.get("error");
                                if (error instanceof JSONObject) {
                                    String detail = ((JSONObject) error).optString("message", "");
                                    if (!detail.isEmpty()) message = detail;
                                }
                            }
                        } catch (Exception ignored) {
                        }
                        notifyDeepSeek(id, false, message);
                        return;
                    }
                    JSONObject parsed = new JSONObject(raw);
                    JSONArray choices = parsed.optJSONArray("choices");
                    if (choices == null || choices.length() == 0) {
                        notifyDeepSeek(id, false, "没有返回总结");
                        return;
                    }
                    JSONObject message = choices.getJSONObject(0).optJSONObject("message");
                    String text = message == null ? "" : message.optString("content", "");
                    if (text == null || text.trim().isEmpty()) {
                        notifyDeepSeek(id, false, "没有返回总结");
                    } else {
                        notifyDeepSeek(id, true, text.trim());
                    }
                } catch (Exception error) {
                    android.util.Log.e("idiary", "deepseek request failed", error);
                    notifyDeepSeek(id, false, "网络连接失败");
                } finally {
                    if (connection != null) connection.disconnect();
                }
            }).start();
        }
    }
}
