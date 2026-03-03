import { useState } from "react";
import { supabase } from "../lib/supabase";

function Contact() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccess("");
    setError("");

    if (!name || !email || !message) {
      setError("Please fill in all fields.");
      return;
    }

    try {
      setSubmitting(true);
      const { error: insertError } = await supabase
        .from("messages")
        .insert([{ name, email, message }]);

      if (insertError) {
        setError(insertError.message);
        return;
      }

      setSuccess("Thank you! Your message has been sent.");
      setName("");
      setEmail("");
      setMessage("");
    } catch (_err) {
      setError("Failed to send message. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={styles.container}>
      <h1>Contact Us</h1>
      <p>
        We'd love to hear from you. Reach out to us for business inquiries,
        collaborations, or support.
      </p>

      <form style={styles.form} onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Your Name"
          style={styles.input}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          type="email"
          placeholder="Your Email"
          style={styles.input}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <textarea
          placeholder="Your Message"
          style={styles.textarea}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
        <button style={styles.button} type="submit" disabled={submitting}>
          {submitting ? "Sending..." : "Send Message"}
        </button>
        {success && (
          <p style={{ color: "#2ecc71", marginTop: "8px" }}>{success}</p>
        )}
        {error && (
          <p style={{ color: "#e74c3c", marginTop: "8px" }}>{error}</p>
        )}
      </form>
    </div>
  );
}

const styles = {
  container: {
    padding: "60px 80px",
    textAlign: "center",
    minHeight: "80vh",
    background: "#f8f9fb",
  },
  form: {
    marginTop: "40px",
    display: "flex",
    flexDirection: "column",
    gap: "15px",
    alignItems: "center",
  },
  input: {
    padding: "10px",
    width: "300px",
  },
  textarea: {
    padding: "10px",
    width: "300px",
    height: "100px",
  },
  button: {
    padding: "10px 20px",
    background: "linear-gradient(90deg, #2ecc71, #3498db)",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
  },
};

export default Contact;