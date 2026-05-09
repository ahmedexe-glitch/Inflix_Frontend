"use client";

import React, { useState, useEffect } from "react";
import { getComments, postComment } from "@/app/blog/services/commentsService";

function buildTree(flat) {
  const map = new Map();
  const roots = [];
  (flat || []).forEach((c) => {
    map.set(c._id, { ...c, replies: [] });
  });
  (flat || []).forEach((c) => {
    const node = map.get(c._id);
    if (c.parentId && map.has(c.parentId)) {
      map.get(c.parentId).replies.push(node);
    } else {
      roots.push(node);
    }
  });
  return roots;
}

export default function BlogComments({ blogId, initialComments }) {
  const hasInitial = Array.isArray(initialComments);
  const [comments, setComments] = useState(hasInitial ? initialComments : []);
  const [loading, setLoading] = useState(!hasInitial);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [text, setText] = useState("");
  const [replyTo, setReplyTo] = useState(null);
  const [replyName, setReplyName] = useState("");
  const [replyEmail, setReplyEmail] = useState("");
  const [replyText, setReplyText] = useState("");

  const fetchComments = async () => {
    if (!blogId) return;
    setLoading(true);
    const list = await getComments(blogId);
    setComments(list);
    setLoading(false);
  };

  useEffect(() => {
    if (!blogId) return;
    if (hasInitial) {
      setComments(initialComments);
      setLoading(false);
      return;
    }
    fetchComments();
  }, [blogId, initialComments]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!name.trim() || !email.trim() || !text.trim()) {
      setError("Please fill in name, email, and comment.");
      return;
    }
    setSubmitting(true);
    const result = await postComment(blogId, { name, email, text });
    setSubmitting(false);
    if (result.success) {
      setName("");
      setEmail("");
      setText("");
      await fetchComments();
    } else {
      setError(result.message || "Failed to post comment.");
    }
  };

  const handleReplySubmit = async (e, parentId) => {
    e.preventDefault();
    setError("");
    if (!replyName.trim() || !replyEmail.trim() || !replyText.trim()) {
      setError("Please fill in name, email, and reply.");
      return;
    }
    setSubmitting(true);
    const result = await postComment(blogId, {
      name: replyName,
      email: replyEmail,
      text: replyText,
      parentId,
    });
    setSubmitting(false);
    if (result.success) {
      setReplyTo(null);
      setReplyName("");
      setReplyEmail("");
      setReplyText("");
      await fetchComments();
    } else {
      setError(result.message || "Failed to post reply.");
    }
  };

  const tree = buildTree(comments);

  return (
    <section
      id="comments"
      className="mt-10 pt-8 border-t border-inflix scroll-mt-24"
      aria-label="Comments"
    >
      <h3 className="text-2xl font-bold mb-6 text-inflix-primary">Comments</h3>

      {/* Post comment form: name, email, comment, button */}
      <form onSubmit={handleSubmit} className="mb-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          <div>
            <label htmlFor="comment-name" className="block text-sm font-medium mb-1 text-inflix-primary">
              Name *
            </label>
            <input
              id="comment-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="w-full px-3 py-2 rounded-lg border border-inflix text-inflix-primary bg-inflix-white focus:outline-none focus:ring-2"
              required
            />
          </div>
          <div>
            <label htmlFor="comment-email" className="block text-sm font-medium mb-1 text-inflix-primary">
              Email *
            </label>
            <input
              id="comment-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              className="w-full px-3 py-2 rounded-lg border border-inflix text-inflix-primary bg-inflix-white focus:outline-none focus:ring-2"
              required
            />
          </div>
        </div>
        <div className="mb-4">
          <label htmlFor="comment-text" className="block text-sm font-medium mb-1 text-inflix-primary">
            Comment *
          </label>
          <textarea
            id="comment-text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Write your comment..."
            rows={4}
            className="w-full px-3 py-2 rounded-lg border border-inflix text-inflix-primary bg-inflix-white focus:outline-none focus:ring-2 resize-y"
            required
          />
        </div>
        {error && (
          <p className="mb-3 text-sm text-red-700">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="px-5 py-2.5 rounded-lg font-medium text-white bg-inflix-brand transition-opacity disabled:opacity-60"
        >
          {submitting ? "Posting..." : "Post comment"}
        </button>
      </form>

      {/* Comment list with replies */}
      {loading ? (
        <p className="text-sm text-inflix-muted">
          Loading comments...
        </p>
      ) : tree.length === 0 ? (
        <p className="text-sm text-inflix-muted">
          No comments yet. Be the first to comment!
        </p>
      ) : (
        <ul className="space-y-6">
          {tree.map((comment) => (
            <li key={comment._id}>
              <div className="rounded-xl p-4 bg-gray-100 border-l-4 border-inflix-brand">
                <p className="flex flex-wrap items-center gap-2 mb-1 text-sm">
                  <span className="font-semibold text-inflix-primary">{comment.name}</span>
                  <span className="text-xs text-inflix-muted">
                    {comment.createdAt
                      ? new Date(comment.createdAt).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                          timeZone: "UTC",
                        })
                      : ""}
                  </span>
                </p>
                <p className="text-sm whitespace-pre-wrap text-gray-700">
                  {comment.text}
                </p>
                <button
                  type="button"
                  onClick={() => setReplyTo(comment._id)}
                  className="mt-2 text-sm font-medium text-inflix-brand"
                >
                  Reply
                </button>

                {/* Reply form (inline under this comment) */}
                {replyTo === comment._id && (
                  <form
                    onSubmit={(e) => handleReplySubmit(e, comment._id)}
                    className="mt-4 pl-4 border-l-2 border-inflix-brand"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                      <div>
                        <label className="block text-xs font-medium mb-1 text-inflix-primary">
                          Name *
                        </label>
                        <input
                          type="text"
                          value={replyName}
                          onChange={(e) => setReplyName(e.target.value)}
                          placeholder="Your name"
                          className="w-full px-2 py-1.5 text-sm rounded border border-inflix text-inflix-primary bg-inflix-white"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1 text-inflix-primary">
                          Email *
                        </label>
                        <input
                          type="email"
                          value={replyEmail}
                          onChange={(e) => setReplyEmail(e.target.value)}
                          placeholder="your@email.com"
                          className="w-full px-2 py-1.5 text-sm rounded border border-inflix text-inflix-primary bg-inflix-white"
                          required
                        />
                      </div>
                    </div>
                    <div className="mb-3">
                      <label className="block text-xs font-medium mb-1 text-inflix-primary">
                        Reply *
                      </label>
                      <textarea
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder="Write your reply..."
                        rows={2}
                        className="w-full px-2 py-1.5 text-sm rounded border border-inflix text-inflix-primary bg-inflix-white resize-y"
                        required
                      />
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        disabled={submitting}
                        className="px-3 py-1.5 text-sm rounded font-medium text-white bg-inflix-brand disabled:opacity-60"
                      >
                        {submitting ? "Posting..." : "Post reply"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setReplyTo(null);
                          setReplyName("");
                          setReplyEmail("");
                          setReplyText("");
                        }}
                        className="px-3 py-1.5 text-sm rounded border border-inflix text-inflix-primary"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                {/* Nested replies */}
                {comment.replies && comment.replies.length > 0 && (
                  <ul className="mt-4 space-y-3 pl-4">
                    {comment.replies.map((reply) => (
                      <li key={reply._id}>
                        <div className="rounded-lg py-2 px-3 bg-inflix-white border border-inflix">
                          <p className="flex flex-wrap items-center gap-2 mb-0.5 text-sm">
                            <span className="font-semibold text-inflix-primary">{reply.name}</span>
                            <span className="text-xs text-inflix-muted">
                              {reply.createdAt
                                ? new Date(reply.createdAt).toLocaleDateString("en-US", {
                                    year: "numeric",
                                    month: "short",
                                    day: "numeric",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                    timeZone: "UTC",
                                  })
                                : ""}
                            </span>
                          </p>
                          <p className="text-sm whitespace-pre-wrap text-gray-700">{reply.text}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
