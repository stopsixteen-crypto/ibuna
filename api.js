import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

export const fileUrl = (id) => (id ? `${API}/files/${id}` : null);

export const getContent = async () => {
  const { data } = await axios.get(`${API}/content`);
  return data;
};

export const updateContent = async (patch, passcode) => {
  const { data } = await axios.put(`${API}/content`, patch, {
    headers: { "x-passcode": passcode },
  });
  return data;
};

export const verifyPasscode = async (passcode) => {
  try {
    await axios.post(`${API}/auth`, { passcode });
    return true;
  } catch {
    return false;
  }
};

export const uploadFile = async (file, passcode) => {
  // Use multipart for efficiency (avoids base64 overhead) — supports up to 50MB.
  const form = new FormData();
  form.append("file", file);
  const { data } = await axios.post(`${API}/upload-multipart`, form, {
    headers: { "x-passcode": passcode },
    maxContentLength: Infinity,
    maxBodyLength: Infinity,
  });
  return data.file_id;
};
