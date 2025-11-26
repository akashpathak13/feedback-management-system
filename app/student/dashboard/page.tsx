"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface ResponseType {
  id: string;
  text: string;
  studentId: string;
  feedbackId: string;
  seenByAdmin: boolean;
  submittedAt?: string;
}

interface FeedbackType {
  id: string;
  title: string;
  description?: string;
  createdAt: string;
  responses: ResponseType[];
}

interface UserType {
  id: string;
  name: string;
  role: string;
  email: string;
}

export default function UnsubmittedFeedbacks() {
  const [feedbacks, setFeedbacks] = useState<FeedbackType[]>([]);
  const [responses, setResponses] = useState<{ [key: string]: string }>({});
  const [user, setUser] = useState<UserType | null>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      const userObj: UserType = JSON.parse(storedUser);
      setUser(userObj);
    }
  }, []);

  useEffect(() => {
    if (!user) return;

    const fetchFeedbacks = async () => {
      try {
        const res = await fetch(`/api/feedbacks?studentId=${user.id}`);
        const data: FeedbackType[] = await res.json();
        const unsubmitted = data
          .map((f) => ({
            ...f,
            responses:
              f.responses?.filter((r) => r.studentId === user.id) || [],
          }))
          .filter((f) => f.responses.length === 0)
          .reverse();

        setFeedbacks(unsubmitted);
      } catch (err) {
        console.error("Error fetching feedbacks:", err);
      }
    };

    fetchFeedbacks();
  }, [user]);

  const handleChange = (feedbackId: string, value: string) => {
    setResponses((prev) => ({ ...prev, [feedbackId]: value }));
  };

  const handleSubmit = async (feedbackId: string) => {
    if (!user) return;

    const text = responses[feedbackId]?.trim();
    if (!text) {
      alert("Response cannot be empty");
      return;
    }

    const feedback = feedbacks.find((f) => f.id === feedbackId);
    if (!feedback) return;

    const newResponse: ResponseType = {
      id: Date.now().toString(),
      text,
      studentId: user.id,
      feedbackId,
      seenByAdmin: false,
      submittedAt: new Date().toISOString(),
    };

    const updatedFeedback = {
      ...feedback,
      responses: [...(feedback.responses || []), newResponse],
    };

    try {
      await fetch("/api/feedbacks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedFeedback),
      });

      setResponses((prev) => ({ ...prev, [feedbackId]: "" }));
      const remaining = feedbacks.filter((f) => f.id !== feedbackId);
      setFeedbacks(remaining);
    } catch (err) {
      console.error("Error submitting feedback:", err);
    }
  };

  return (
    <div className="min-h-screen p-8 bg-gray-50">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-4xl font-extrabold mb-6 text-gray-800">
          Hello, {user?.name || "Student"}
        </h1>

        <Link
          href="/"
          onClick={() => localStorage.removeItem("user")}
          className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
        >
          Logout
        </Link>
      </div>

      <div className="mb-6 flex gap-4">
        <Link
          href="/student/dashboard"
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg"
        >
          Unsubmitted
        </Link>
        <Link
          href="/student/dashboard/submitted-feedbacks"
          className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg"
        >
          Submitted
        </Link>
      </div>

      {feedbacks.length === 0 && (
        <p className="text-gray-500">No feedbacks to submit.</p>
      )}

      <div className="space-y-6">
        {feedbacks.map((f) => (
          <div
            key={f.id}
            className="bg-white p-6 rounded-2xl shadow-md border border-gray-200"
          >
            <h2 className="text-2xl font-semibold text-gray-800 mb-2">
              {f.title}
            </h2>
            {f.description && (
              <p className="text-gray-600 mb-4">{f.description}</p>
            )}

            <textarea
              value={responses[f.id] || ""}
              onChange={(e) => handleChange(f.id, e.target.value)}
              placeholder="Write your feedback..."
              className="w-full border text-gray-900 border-gray-300 p-3 rounded-lg mb-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />

            <button
              onClick={() => handleSubmit(f.id)}
              className="w-full py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition shadow-md"
            >
              Submit
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
