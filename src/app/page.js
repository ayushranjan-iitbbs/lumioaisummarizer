"use client";
import { useState } from "react";

export default function Home() {
  const [transcript, setTranscript] = useState("");
  const [prompt, setPrompt] = useState("");
  const [summary, setSummary] = useState("");
  const [recipients, setRecipients] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const [subject, setSubject] = useState("Meeting Summary");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");

  const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  // Generate summary
  const handleSummarize = async () => {
    if (!transcript) {
      alert("Please provide a meeting transcript or upload a file.");
      return;
    }
    setLoading(true);
    setStatus("Generating summary...");
    try {
      const res = await fetch("/api/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript, prompt }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to generate summary");
      setSummary(data.summary);
      setStatus("Summary generated successfully!");
    } catch (e) {
      setStatus("Error: " + e.message);
    } finally {
      setLoading(false);
    }
  };

  // Handle file uploads (.txt or audio)
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const fileType = file.type;

    if (fileType === "text/plain") {
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target.result;
        setTranscript(text);
        setSummary(""); // clear old summary
        setStatus("Transcript loaded from text file. Click 'Generate Summary'.");
      };
      reader.readAsText(file);
    } else if (fileType.startsWith("audio/")) {
      setLoading(true);
      setStatus("Transcribing audio...");
      try {
        const formData = new FormData();
        formData.append("file", file);

        const res = await fetch("/api/transcribe", {
          method: "POST",
          body: formData,
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Transcription failed");

        setTranscript(data.transcript);
        setSummary(""); // clear old summary
        setStatus("Audio transcribed successfully! Click 'Generate Summary'.");
      } catch (e) {
        setStatus("Error: " + e.message);
      } finally {
        setLoading(false);
      }
    } else {
      alert("Please upload a .txt file or an audio file.");
    }
  };

  // Send email
  const handleSend = async () => {
    if (!recipients.length || !summary) {
      alert("Recipients and a summary are required.");
      return;
    }
    setLoading(true);
    setStatus("Sending email...");
    try {
      const res = await fetch("/api/send-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to: recipients, subject, summary }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send email");
      setStatus("Email sent successfully!");
      setRecipients([]);
      setInputValue("");
      setSummary("");
      setTranscript("");
    } catch (e) {
      setStatus("Error: " + e.message);
    } finally {
      setLoading(false);
    }
  };

  // Recipient input handling with email validation
  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      const newEmail = inputValue.trim();
      if (newEmail && isValidEmail(newEmail)) {
        setRecipients([...recipients, newEmail]);
        setInputValue("");
      } else if (newEmail) {
        alert("Please enter a valid email address.");
      }
    }
  };

  const removeRecipient = (index) => {
    setRecipients(recipients.filter((_, i) => i !== index));
  };

  return (
    <main className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-3xl w-full bg-white rounded-3xl shadow-xl p-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col items-center text-center">
          <h1 className="text-4xl font-bold text-gray-800 tracking-tight font-outfit">
            Lumio AI Meeting Summarizer
          </h1>
          <p className="mt-2 text-gray-500">
            Generate and send meeting summaries with a single click - Made by Ayush Ranjan
          </p>
        </div>

        {/* Meeting Transcript */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Meeting Transcript
          </label>
          <textarea
            rows={6}
            value={transcript}
            onChange={(e) => {
              setTranscript(e.target.value);
              setSummary(""); // clear old summary when typing
            }}
            className="w-full p-4 rounded-lg border border-gray-300 bg-gray-50 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow"
            placeholder="Paste your meeting transcript here..."
          />
        </div>

        {/* File Upload */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Upload Transcript File  (.txt file is working fine for audio use .mp3 it have some quota issue currently with whisper chatgpt)
          </label>
          <input
            type="file"
            accept=".txt, audio/*"
            onChange={handleFileUpload}
            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
          />
        </div>

        {/* Generate Summary Button */}
        <button
          disabled={loading}
          onClick={handleSummarize}
          className="mt-2 w-full py-3 rounded-xl font-semibold bg-blue-600 text-white hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
        >
          ⚡ Generate Summary
        </button>

        {/* Custom Prompt */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Custom Prompt (Optional)
          </label>
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="w-full p-4 rounded-lg border border-gray-300 bg-gray-50 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow"
            placeholder='e.g., "Summarize in bullet points focusing on action items and decisions."'
          />
        </div>

        {/* Summary */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Summary (Editable)
          </label>
          <textarea
            rows={6}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            className="w-full p-4 rounded-lg border border-gray-300 bg-gray-50 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow"
            placeholder="Your AI-generated summary will appear here."
          />
        </div>

        {/* Recipients */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Recipients
          </label>
          <div className="flex flex-wrap gap-2 p-2 border border-gray-300 rounded-lg bg-gray-50">
            {recipients.map((email, index) => (
              <div
                key={index}
                className="flex items-center bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm"
              >
                {email}
                <button
                  type="button"
                  onClick={() => removeRecipient(index)}
                  className="ml-2 text-blue-600 hover:text-red-600 font-bold"
                >
                  ✕
                </button>
              </div>
            ))}
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              className="flex-1 min-w-[150px] p-2 focus:outline-none bg-gray-50"
              placeholder="Type email & press comma or Enter"
            />
          </div>
        </div>

        {/* Subject */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Email Subject
          </label>
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full p-4 rounded-lg border border-gray-300 bg-gray-50 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow"
          />
        </div>

        {/* Send Email Button */}
        <button
          disabled={loading}
          onClick={handleSend}
          className="w-full py-3 rounded-xl font-semibold bg-green-600 text-white hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
        >
          📧 Send Email
        </button>

        {/* Status */}
        {status && (
          <p className="mt-4 text-center text-sm font-medium text-gray-600 animate-pulse">
            {status}
          </p>
        )}
      </div>
    </main>
  );
}
