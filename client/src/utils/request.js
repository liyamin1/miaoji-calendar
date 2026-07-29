export const BASE_URL = "http://localhost:3000";

export function request(options) {
  const { url, method = "GET", data, header = {} } = options;

  return new Promise((resolve, reject) => {
    uni.request({
      url: `${BASE_URL}${url}`,
      method,
      data,
      header: {
        "Content-Type": "application/json",
        ...header,
      },
      success: (res) => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(res.data);
          return;
        }
        reject(res.data || { error: "Request failed" });
      },
      fail: (err) => {
        reject(err);
      },
    });
  });
}

export function uploadImage(filePath) {
  return new Promise((resolve, reject) => {
    uni.uploadFile({
      url: `${BASE_URL}/api/uploads`,
      filePath,
      name: "file",
      success: (res) => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          try {
            const body = JSON.parse(res.data);
            resolve(body.data.url);
            return;
          } catch (error) {
            reject(error);
            return;
          }
        }

        try {
          reject(JSON.parse(res.data));
        } catch (error) {
          reject({ error: "Upload failed" });
        }
      },
      fail: (err) => {
        reject(err);
      },
    });
  });
}

export function resolveAssetUrl(path) {
  if (!path) return "";
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${BASE_URL}${path}`;
}
