"use client";

import { useState } from "react";
import { sendChat } from "../actions";
import styles from "./Chat.module.css";

type ChatMessage = {
  role: string;
  content: string;
};

export default function Chat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!input.trim()) {
      return;
    }

    const updatedMessages = [...messages, { role: "user", content: input }];
    setMessages(updatedMessages);
    setInput("");

    const assistantMessage = await sendChat(updatedMessages);
    setMessages([...updatedMessages, assistantMessage]);
  }

  return (
    <section className={styles.chat} aria-label="Chat">
      <ul className={styles.messages}>
        {messages.length === 0 ? (
          <li className={styles.empty}>Start a conversation.</li>
        ) : (
          messages.map((message, index) => (
            <li
              className={`${styles.message} ${
                message.role === "user" ? styles.user : styles.assistant
              }`}
              key={index}
            >
              <span className={styles.role}>{message.role}</span>
              <span className={styles.content}>{message.content}</span>
            </li>
          ))
        )}
      </ul>
      <form className={styles.form} onSubmit={handleSubmit}>
        <input
          className={styles.input}
          value={input}
          placeholder="Ask something..."
          aria-label="Message"
          onChange={(event) => setInput(event.target.value)}
        />
        <button className={styles.button} type="submit">
          Send
        </button>
      </form>
    </section>
  );
}
