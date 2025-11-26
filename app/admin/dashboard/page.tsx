"use client";

import { useEffect, useState } from "react";
import { PieChart, Pie, Cell, Legend } from "recharts";
import Link from "next/link";

interface ResponseType {
  id: string;
  text: string;
  studentId: string;
  feedbackId: string;
  seenByAdmin: boolean;
}

interface FeedbackType {
  id: string;
  title: string;
  description?: string;
  createdAt: string;
  responses: ResponseType[];
}

export default function AdminDashboard() {
  const [feedbacks, setFeedbacks] = useState<FeedbackType[]>([]);
  const [chatPrompt, setChatPrompt] = useState("");
  const [chatResponse, setChatResponse] = useState("");

  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");

  useEffect(() => {
    fetchFeedbacks();
  }, []);

  const fetchFeedbacks = async () => {
    const res = await fetch("/api/feedbacks");
    const data = await res.json();
    setFeedbacks(data);
  };

  const toggleSeen = async (feedbackId: string, responseId: string) => {
    setFeedbacks((prev) =>
      prev.map((f) =>
        f.id === feedbackId
          ? {
              ...f,
              responses: f.responses.map((r) =>
                r.id === responseId ? { ...r, seenByAdmin: !r.seenByAdmin } : r
              ),
            }
          : f
      )
    );

    const feedback = feedbacks.find((f) => f.id === feedbackId);
    if (!feedback) return;

    const updatedResponses = feedback.responses.map((r) =>
      r.id === responseId ? { ...r, seenByAdmin: !r.seenByAdmin } : r
    );

    await fetch("/api/feedbacks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...feedback, responses: updatedResponses }),
    });
  };

  const handleChat = async () => {
    const res = await fetch("/api/chatbot", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: chatPrompt, feedbacks }),
    });
    const data = await res.json();
    setChatResponse(data.response);
  };

  const handleCreateFeedback = async () => {
    if (!newTitle.trim()) return alert("Title is required");

    const newFeedback = {
      id: Date.now().toString(),
      title: newTitle,
      description: newDescription,
      createdAt: new Date().toISOString(),
      responses: [],
    };

    await fetch("/api/feedbacks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newFeedback),
    });

    setNewTitle("");
    setNewDescription("");
    fetchFeedbacks();
  };

  const totalResponses = feedbacks.flatMap((f) => f.responses);
  const seenCount = totalResponses.filter((r) => r.seenByAdmin).length;
  const pendingCount = totalResponses.length - seenCount;

  const pieData = [
    { name: "Seen", value: seenCount },
    { name: "Pending", value: pendingCount },
  ];

  const COLORS = ["#4F46E5", "#10B981"];

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-extrabold text-gray-800">
          Admin Dashboard
        </h1>
        <Link
          href="/"
          className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
        >
          Logout
        </Link>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-md border border-gray-200 mb-8">
        <h2 className="text-2xl font-semibold mb-3 text-gray-700">
          Create New Feedback
        </h2>
        <input
          type="text"
          placeholder="Feedback Title"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          className="w-full border text-gray-900 border-gray-300 p-3 rounded-lg mb-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <textarea
          placeholder="Feedback Description"
          value={newDescription}
          onChange={(e) => setNewDescription(e.target.value)}
          className="w-full border text-gray-900 border-gray-300 p-3 rounded-lg mb-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <button
          onClick={handleCreateFeedback}
          className="w-full py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition shadow-md"
        >
          Create Feedback
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <h2 className="text-2xl font-semibold mb-4 text-gray-700">
            All Feedbacks
          </h2>
          {feedbacks.length === 0 && (
            <p className="text-gray-500">No feedbacks yet.</p>
          )}
          {feedbacks.map((f) => (
            <div
              key={f.id}
              className="bg-white p-6 rounded-2xl shadow-md mb-6 border border-gray-200"
            >
              <h3 className="text-lg font-bold text-gray-800">{f.title}</h3>
              <p className="text-gray-600 mb-4">{f.description}</p>
              <div className="space-y-3">
                {f.responses.map((r) => (
                  <div
                    key={r.id}
                    className="flex justify-between items-center border p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition"
                  >
                    <span className="text-gray-700">{r.text}</span>
                    <label className="flex items-center gap-2 text-gray-600">
                      <input
                        type="checkbox"
                        checked={r.seenByAdmin}
                        onChange={() => toggleSeen(f.id, r.id)}
                        className="accent-indigo-500"
                      />
                      Seen
                    </label>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div>
          <h2 className="text-2xl font-semibold mb-4 text-gray-700">
            Feedback Status
          </h2>
          <div className="bg-white p-6 rounded-2xl shadow-md border border-gray-200 mb-6">
            <PieChart width={300} height={300}>
              <Pie
                data={pieData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={90}
                fill="#8884d8"
                label
              >
                {pieData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Legend />
            </PieChart>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-md border border-gray-200">
            <h2 className="text-2xl font-semibold mb-3 text-gray-700">
              Chatbot
            </h2>
            <textarea
              className="w-full border text-gray-900 border-gray-300 p-3 rounded-lg mb-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              value={chatPrompt}
              onChange={(e) => setChatPrompt(e.target.value)}
              placeholder="Ask about feedback..."
            />
            <button
              onClick={handleChat}
              className="w-full py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition shadow-md"
            >
              Ask
            </button>
            {chatResponse && (
              <div className="mt-4 p-3 bg-gray-50 border border-gray-200 rounded-lg shadow-sm text-gray-700">
                {chatResponse}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
