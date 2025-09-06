import React, { useEffect, useState } from "react";
import EmailCard from "./EmailCard";

export default function EmailList() {
  const [emails, setEmails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All"); // "All", "Support", "Query", "Help", "Request"

  const [filter, setFilter] = useState("All"); // can be "All", "Urgent", "Not urgent", "Resolved", "Pending"
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedEmail, setSelectedEmail] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [showModal, setShowModal] = useState(false);
  const emailsPerPage = 5;

  // Fetch and store emails
  const fetchAndStoreEmails = async () => {
    try {
      await fetch("http://127.0.0.1:5000/fetch"); // Fetch + store emails
      const res = await fetch("http://127.0.0.1:5000/emails"); // Get all stored emails
      const data = await res.json();
      setEmails(data);
    } catch (err) {
      console.error("Failed to fetch emails:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAndStoreEmails();
  }, []);

  // Open reply modal
  const openReplyModal = (email) => {
    setSelectedEmail(email);
    setReplyText(email.response || "");
    setShowModal(true);
  };

  // Approve & Send reply
  const handleSendReply = async () => {
    try {
      const res = await fetch(
        `http://127.0.0.1:5000/send_reply/${selectedEmail.id}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            reply: replyText,
            approved: true,
          }),
        }
      );

      const data = await res.json();
      if (res.ok) {
        alert("Reply sent successfully!");
        setEmails((prev) =>
          prev.map((email) =>
            email.id === selectedEmail.id
              ? { ...email, response: replyText, resolved: true, status: "Replied" }
              : email
          )
        );
        setShowModal(false);
      } else {
        alert(data.error || "Failed to send reply.");
      }
    } catch (err) {
      console.error(err);
      alert("Failed to send reply.");
    }
  };


const handleApprove = async (id) => {
  try {
    const res = await fetch(`http://127.0.0.1:5000/emails/${id}/approve`, {
      method: "POST",
    });
    if (res.ok) {
      alert("Email approved and sent!");
      fetchAndStoreEmails(); // Refresh list
    } else {
      alert("Failed to approve email");
    }
  } catch (err) {
    console.error(err);
  }
};



  // Mark email as resolved
  const handleMarkResolved = async (id) => {
    try {
      const res = await fetch(`http://127.0.0.1:5000/resolve/${id}`, {
        method: "POST",
      });
      if (res.ok) {
        alert("Email marked as resolved!");
        setEmails((prev) =>
          prev.map((email) =>
            email.id === id ? { ...email, resolved: true } : email
          )
        );
      } else {
        alert("Failed to mark as resolved.");
      }
    } catch (err) {
      console.error(err);
      alert("Error marking as resolved.");
    }
  };

const handleEdit = async (id, updatedResponse) => {
  try {
    await fetch(`http://localhost:5000/emails/${id}`, {  // ✅ point to Flask backend
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ draft_response: updatedResponse }),
    });

    // Update UI
    setEmails(prev =>
      prev.map(email =>
        email.id === id ? { ...email, draft_response: updatedResponse } : email
      )
    );
  } catch (error) {
    console.error("Failed to update draft response:", error);
  }
};



  // Stats
  const totalEmails = emails.length;
  const urgentEmails = emails.filter((e) => e.priority === "Urgent").length;
  const resolvedEmails = emails.filter((e) => e.resolved).length;
  const pendingEmails = totalEmails - resolvedEmails;

  // Filter & search
 const filteredEmails = emails.filter((email) => {
  const matchesSearch =
    email.sender.toLowerCase().includes(search.toLowerCase()) ||
    email.subject.toLowerCase().includes(search.toLowerCase());

  // Filter by priority / resolved status
  let matchesFilter = true;
  if (filter === "Urgent") matchesFilter = email.priority === "Urgent";
  else if (filter === "Not urgent") matchesFilter = email.priority !== "Urgent";
  else if (filter === "Resolved") matchesFilter = email.resolved === true;
  else if (filter === "Pending") matchesFilter = email.resolved === false;

  // Filter by category keywords
  let matchesCategory = true;
  if (categoryFilter !== "All") {
    matchesCategory = email.subject.toLowerCase().includes(categoryFilter.toLowerCase());
  }

  return matchesSearch && matchesFilter && matchesCategory;
});



  // Pagination
  const indexOfLastEmail = currentPage * emailsPerPage;
  const indexOfFirstEmail = indexOfLastEmail - emailsPerPage;
  const currentEmails = filteredEmails.slice(indexOfFirstEmail, indexOfLastEmail);
  const totalPages = Math.ceil(filteredEmails.length / emailsPerPage);

  // Loading state
  if (loading) {
    return (
      <div className="flex justify-center items-center h-40">
        <div className="w-10 h-10 border-4 border-blue-500 border-dashed rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!emails.length) {
    return <p>No emails found.</p>;
  }

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-6">Emails Stats</h2>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-blue-100 text-blue-800 p-4 rounded-lg text-center shadow">
          <h3 className="text-lg font-semibold">{totalEmails}</h3>
          <p className="text-sm">Total Emails</p>
        </div>
        <div className="bg-red-100 text-red-800 p-4 rounded-lg text-center shadow">
          <h3 className="text-lg font-semibold">{urgentEmails}</h3>
          <p className="text-sm">Urgent</p>
        </div>
        <div className="bg-green-100 text-green-800 p-4 rounded-lg text-center shadow">
          <h3 className="text-lg font-semibold">{resolvedEmails}</h3>
          <p className="text-sm">Resolved</p>
        </div>
        <div className="bg-yellow-100 text-yellow-800 p-4 rounded-lg text-center shadow">
          <h3 className="text-lg font-semibold">{pendingEmails}</h3>
          <p className="text-sm">Pending</p>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4 gap-3">
        <input
          type="text"
          placeholder="Search by sender or subject..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 w-full md:w-1/2"
        />

        <select
  value={categoryFilter}
  onChange={(e) => setCategoryFilter(e.target.value)}
  className="border border-gray-300 rounded-lg px-3 py-2"
>
  <option value="All">All Categories</option>
  <option value="Support">Support</option>
  <option value="Query">Query</option>
  <option value="Help">Help</option>
  <option value="Request">Request</option>
</select>

        <select
  value={filter}
  onChange={(e) => setFilter(e.target.value)}
  className="border border-gray-300 rounded-lg px-3 py-2"
>
  <option value="All">All</option>
  <option value="Urgent">Urgent</option>
  <option value="Not urgent">Not urgent</option>
  <option value="Resolved">Resolved</option>
  <option value="Pending">Not resolved</option>
</select>



      </div>

      {/* Email Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {currentEmails.map((email) => (
          <EmailCard
            key={email.id}
            email={email}
            onReply={openReplyModal}
            onApprove={handleApprove}
            onResolve={handleMarkResolved}
            onEdit={handleEdit}
          />
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-between items-center mt-4">
          <button
            onClick={() => setCurrentPage(currentPage - 1)}
            disabled={currentPage === 1}
            className="px-4 py-2 bg-gray-200 rounded disabled:opacity-50"
          >
            Prev
          </button>
          <span>
            Page {currentPage} of {totalPages}
          </span>
          <button
            onClick={() => setCurrentPage(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="px-4 py-2 bg-gray-200 rounded disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}

      {/* Reply Modal */}
      {showModal && selectedEmail && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white p-6 rounded-lg w-1/2 shadow-lg">
            <h3 className="text-lg font-bold mb-4">
              Reply to {selectedEmail.sender}
            </h3>
            <textarea
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              className="w-full border border-gray-300 rounded-lg p-2 mb-4"
              rows="6"
            />
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
              >
                Cancel
              </button>
              <button
                onClick={handleSendReply}
                className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700"
              >
                Approve & Send
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}