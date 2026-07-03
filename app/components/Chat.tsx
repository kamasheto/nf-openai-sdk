"use client";

import { useState } from "react";
import { sendSDKChat, TReply } from "../actions";
import styles from "./Chat.module.css";
import { ChatCompletionMessageParam } from "openai/resources";

type ChatMessage = ChatCompletionMessageParam

export default function Chat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [followups, setFollowups] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  async function sendInput(userChoice: string) {
    setLoading(true);

    const newMessage: ChatMessage = { role: "user", content: userChoice };
    const updatedMessages = [...messages, newMessage];
    setMessages(updatedMessages);
    setInput("");
    setFollowups([]);

    const assistantMessage: TReply = await sendSDKChat(updatedMessages);
    const assistantMessageFormatted: ChatMessage = {
      role: "assistant",
      content: assistantMessage.reply,
    };
    if (assistantMessage.followups) {
      setFollowups(assistantMessage.followups);
    }
    setMessages([...updatedMessages, assistantMessageFormatted]);

    setLoading(false);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!input.trim()) {
      return;
    }

    await sendInput(input);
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
        {followups.length > 0 && (
          <li className={`${styles.message} ${styles.user}`}>
              {followups.map((followup, index) => (
                <button
                  key={index}
                  className={styles.followupButton}
                  onClick={() => sendInput(followup)}
                >
                  {followup}
                </button>
              ))}
          </li>
        )}
        {loading && (
          <li className={`${styles.message } ${styles.assistant}`}>
            <span className={styles.role}>assistant</span>
            <span className={styles.content}>Loading...</span>
          </li>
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
