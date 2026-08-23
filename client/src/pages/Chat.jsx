import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import API from "../services/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./Chat.css";

function Chat() {
  const { swapId } = useParams();

  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchMessages();
  }, []);

  const fetchMessages = async () => {
    try {
      const response = await API.get(
        `/messages/${swapId}`
      );

      setMessages(response.data);
    } catch (error) {
      console.log(error);
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();

    if (!message.trim()) return;

    try {
      await API.post("/messages", {
        swapId,
        receiver: "RECEIVER_USER_ID",
        message
      });

      setMessage("");

      fetchMessages();
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <>
      <Navbar />

      <main className="chat-page">

        <div className="chat-container">

          <div className="chat-header">
            <h1>Skill Swap Chat</h1>
            <p>Communicate with your learning partner.</p>
          </div>

          <div className="messages-box">

            {messages.map((item) => (
              <div
                className="message"
                key={item._id}
              >
                <div className="message-user">
                  {item.sender?.name}
                </div>

                <div className="message-text">
                  {item.message}
                </div>

                <small>
                  {new Date(
                    item.createdAt
                  ).toLocaleTimeString()}
                </small>
              </div>
            ))}

          </div>

          <form
            className="message-form"
            onSubmit={sendMessage}
          >
            <input
              value={message}
              onChange={(e) =>
                setMessage(e.target.value)
              }
              placeholder="Type your message..."
            />

            <button type="submit">
              Send
            </button>
          </form>

        </div>

      </main>

      <Footer />
    </>
  );
}

export default Chat;