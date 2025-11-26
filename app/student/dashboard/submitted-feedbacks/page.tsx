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

export default function SubmittedFeedbacks() {
  const [feedbacks, setFeedbacks] = useState<FeedbackType[]>([]);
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
        const filtered = data
          .map((f) => ({
            ...f,
            responses: f.responses.filter((r) => r.studentId === user.id),
          }))
          .filter((f) => f.responses.length > 0)
          .reverse();
        setFeedbacks(filtered);
      } catch (err) {
        console.error("Failed to fetch submitted feedbacks:", err);
      }
    };
    fetchFeedbacks();
  }, [user]);

  return (
    <div className="min-h-screen p-8 bg-gray-50">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-4xl font-extrabold text-gray-800">
          Submitted Feedbacks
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
          className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg"
        >
          Unsubmitted
        </Link>
        <Link
          href="/student/dashboard/submitted-feedbacks"
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg"
        >
          Submitted
        </Link>
      </div>

      {feedbacks.length === 0 && (
        <p className="text-gray-500">No submitted feedbacks yet.</p>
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

            {f.responses.map((r) => (
              <div
                key={r.id}
                className="p-3 border border-gray-200 rounded-lg bg-gray-50 flex flex-col"
              >
                <span className="font-semibold text-gray-800">{f.title}</span>
                <span className="text-sm text-gray-500 mb-1">
                  Submitted on:{" "}
                  {r.submittedAt
                    ? new Date(r.submittedAt).toLocaleString()
                    : "Unknown"}
                </span>
                <span className="text-gray-700">{r.text}</span>
                {r.seenByAdmin && (
                  <span className="text-green-600 font-medium mt-1">
                    (Seen by admin)
                  </span>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
