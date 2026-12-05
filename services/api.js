import axios from 'axios';

// ============================================================
// ⚠️ IMPORTANT: Replace this IP with YOUR computer's IPv4 address
// Example: http://192.168.1.15:5000/api
// DO NOT USE localhost OR 127.0.0.1
// ============================================================
const API_BASE_URL = 'https://mcq-backend-5nlp.onrender.com/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ============================================================
// SUBJECT API
// ============================================================
export const getSubjects = async () => {
  const response = await api.get('/subjects');
  return response.data.data; // Note: Backend returns { success, count, data }
};

export const createSubject = async (subjectData) => {
  const response = await api.post('/subjects', subjectData);
  return response.data.data;
};

export const updateSubject = async (subjectId, subjectData) => {
  const response = await api.put(`/subjects/${subjectId}`, subjectData);
  return response.data.data;
};

export const deleteSubject = async (subjectId) => {
  await api.delete(`/subjects/${subjectId}`);
  return true;
};

// ============================================================
// QUESTION API
// ============================================================
export const getQuestions = async (subjectId, page = 1, limit = 20) => {
  const response = await api.get(`/questions?subjectId=${subjectId}&page=${page}&limit=${limit}`);
  return response.data; // { success, count, total, totalPages, currentPage, data }
};

export const createQuestion = async (questionData) => {
  const response = await api.post('/questions', questionData);
  return response.data.data;
};

export const deleteQuestion = async (questionId) => {
  await api.delete(`/questions/${questionId}`);
  return true;
};

export const updateQuestion = async (questionId, questionData) => {
  const response = await api.put(`/questions/${questionId}`, questionData);
  return response.data.data;
};

export const getQuestionAnswer = async (questionId) => {
  const response = await api.get(`/questions/${questionId}`);
  return response.data.data;
};

// ============================================================
// QUIZ API
// ============================================================
export const getQuizQuestions = async (subjectId, count = 10) => {
  const response = await api.get(`/questions/quiz?subjectId=${subjectId}&count=${count}`);
  return response.data.data;
};

export const updateQuestionReview = async (questionId, rating, isCorrect) => {
  const response = await api.patch(`/questions/${questionId}/review`, { rating, isCorrect });
  return response.data.data;
};

export const searchQuestionsAPI=async(query)=>{
  const response=await api.get(`/search?q=${query}`)
  return response.data.data;
}

export const getStatsApi=async()=>{
  const response=await api.get('/stats')
  return response.data.data;
}
export const getDailyQuizQuestions = async (count = 20) => {
  const response = await api.get(`/questions/daily?count=${count}`);
  return response.data.data;
};
export const generateAIQuestions = async (subjectId, notesText) => {
  const response = await api.post('/ai/generate', { subjectId, notesText });
  return response.data;
};
export const getAIExplanation=async(question,correctAnswer,userAnswer)=>{
  const response=await api.post('/ai/explain',{question,correctAnswer,userAnswer})
  return response.data.explanation;
}

export default api;
