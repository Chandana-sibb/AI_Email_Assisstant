import React, { useState } from "react";
import { CheckCircle, ChevronDown, ChevronUp } from "lucide-react";

export default function EmailCard({ email, onApprove, onResolve, onEdit }) {
  const isReplied = email.is_sent || !!email.response;
  const [isEditing, setIsEditing] = useState(false);
  const [editedResponse, setEditedResponse] = useState(email.draft_response || "");
  const [expanded, setExpanded] = useState(false);

  const handleSaveEdit = () => {
    onEdit(email.id, editedResponse);
    setIsEditing(false);
  };

  // Color helpers
  const priorityColors = {
    Urgent: "bg-red-500 text-white",
    High: "bg-yellow-400 text-black",
    Normal: "bg-green-400 text-white",
    Low: "bg-blue-400 text-white",
  };

  const sectionBgColors = {
    header: "bg-gradient-to-r from-indigo-200 to-indigo-400",
    draft: "bg-purple-50 border-purple-300",
    sent: "bg-green-50 border-green-300",
    body: "bg-yellow-50 border-yellow-300",
  };

  return (
    <div className="px-4"> {/* Outer left/right padding */}
      <div
        className={`max-w-3xl mx-auto p-5 rounded-2xl border transition-all duration-300 transform  ${
          !isReplied && !email.resolved ? "ring-2 ring-indigo-200 animate-pulse-slow" : ""
        }`}
      >
        {/* Header */}
        <div
          className={`flex justify-between items-start mb-4 p-3 rounded-xl shadow-sm border border-indigo-300 ${sectionBgColors.header}`}
        >
          <h3 className="text-lg font-semibold flex items-center gap-2 text-indigo-900">
            {email.subject}
            {email.resolved && <CheckCircle className="text-green-600" size={18} />}
          </h3>
          <span
            className={`px-3 py-1 text-xs rounded-full font-semibold shadow ${priorityColors[email.priority] || "bg-gray-300 text-gray-800"}`}
          >
            {email.priority}
          </span>
        </div>

        {/* Meta Info */}
        <div className="text-sm mb-3 space-y-1">
          <p><strong className="text-indigo-700">From:</strong> <span className="text-indigo-900">{email.sender}</span></p>
          <p><strong className="text-purple-700">ID:</strong> <span className="text-purple-900">{email.id}</span></p>
          <p><strong className="text-yellow-700">Priority Score:</strong> <span className="text-yellow-900">{email.priority_score || 0}</span></p>
          <p><strong className="text-green-700">Sentiment:</strong> <span className="text-green-900">{email.sentiment || "Neutral"}</span></p>
        </div>

        {/* Draft Response (Editable) */}
        {!isReplied && email.draft_response && (
          <div className={`mt-3 p-4 rounded-xl border shadow-sm ${sectionBgColors.draft}`}>
            <strong className="text-purple-700">Draft Response:</strong>
            {isEditing ? (
              <div className="mt-2">
                <textarea
                  value={editedResponse}
                  onChange={(e) => setEditedResponse(e.target.value)}
                  className="w-full border border-purple-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-purple-500 focus:outline-none transition"
                  rows={3}
                />
                <div className="flex gap-2 mt-3 justify-end">
                  <button
                    onClick={handleSaveEdit}
                    className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg shadow transition transform hover:scale-105"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => {
                      setIsEditing(false);
                      setEditedResponse(email.draft_response);
                    }}
                    className="bg-red-400 hover:bg-red-500 text-white px-4 py-2 rounded-lg shadow transition transform hover:scale-105"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex justify-between items-center mt-2">
                <p className="text-purple-900">{editedResponse}</p>
                <button
                  onClick={() => setIsEditing(true)}
                  className="bg-yellow-400 hover:bg-yellow-500 text-black px-3 py-1 rounded-lg text-sm shadow transition transform hover:scale-105"
                >
                  Edit
                </button>
              </div>
            )}
          </div>
        )}

        {/* Sent Response */}
        {isReplied && (
          <div className={`mt-3 p-4 rounded-xl border shadow-sm ${sectionBgColors.sent}`}>
            <p className="text-green-900">
              <strong>Sent Response:</strong> {email.response}
            </p>
          </div>
        )}

        {/* Collapsible Body */}
        <div className="mt-3">
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex items-center text-indigo-700 text-sm font-medium hover:underline transition"
          >
            {expanded ? (
              <>
                <ChevronUp size={16} className="mr-1" /> Hide Body
              </>
            ) : (
              <>
                <ChevronDown size={16} className="mr-1" /> Show Body
              </>
            )}
          </button>
          {expanded && (
            <div className={`mt-2 p-4 rounded-xl border shadow-sm ${sectionBgColors.body}`}>
              <p className="text-yellow-900">{email.body}</p>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="mt-5 flex justify-end gap-3">
          {!isReplied && email.draft_response && !isEditing && (
            <button
              onClick={() => onApprove(email.id)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl shadow-md transition transform hover:scale-105"
            >
              Approve & Send
            </button>
          )}

          {isReplied && (
            <div className="flex items-center text-green-700 font-medium animate-pulse gap-1">
              <CheckCircle className="w-5 h-5" /> Reply Sent
            </div>
          )}

          {!email.resolved && onResolve && (
            <button
              onClick={() => onResolve(email.id)}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-xl shadow-md transition transform hover:scale-105"
            >
              Mark Resolved
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
