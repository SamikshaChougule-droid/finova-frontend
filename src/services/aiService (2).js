import api from "../api/axios";

export const getAIOverview = async () => {
  const response = await api.get("/ai/overview");
  return response.data?.data || null;
};

export const sendAIMessage = async (message, history = []) => {
  const response = await api.post("/ai/chat", { message, history });
  return response.data;
};
