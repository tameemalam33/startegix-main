import React, { useState } from 'react';

function Footer() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Message Sent:", { email, message });
    alert("Thanks for reaching out! We'll get back to you soon.");
    setEmail("");
    setMessage("");
  };

  return (
    <footer style={styles.wrapper}>
      <div style={styles.container}>
        {/* Brand Section */}
        <div style={styles.section}>
          <h3 style={styles.title}>Startegix Consulting</h3>
          <p>Delivering business excellence through <br/> strategic innovation.</p>
        </div>

        {/* Contact Info */}
        <div style={styles.section}>
          <h4 style={styles.subTitle}>Contact</h4>
          <p>Email: info@startegix.com</p>
          <p>Phone: +91 0000000000</p>
        </div>

        {/* Direct Message Box */}
        <div style={styles.section}>
          <h4 style={styles.subTitle}>Send us a Message</h4>
          <form onSubmit={handleSubmit} style={styles.form}>
            <input 
              type="email" 
              placeholder="Your Email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={styles.input} 
              required 
            />
            <textarea 
              placeholder="How can we help?" 
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              style={styles.textarea} 
              required
            />
            <button type="submit" style={styles.button}>Send Message</button>
          </form>
        </div>
      </div>

      <div style={styles.bottom}>
        <hr style={styles.divider} />
        © {new Date().getFullYear()} Startegix Consulting. All rights reserved.
      </div>
    </footer>
  );
}

const styles = {
  wrapper: {
    background: "linear-gradient(90deg, #2ecc71, #3498db)",
    color: "#fff",
    padding: "60px 20px",
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
  },
  container: {
    maxWidth: "1200px",
    margin: "0 auto",
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: "40px",
  },
  section: {
    flex: "1 1 250px",
  },
  title: {
    fontSize: "1.5rem",
    marginBottom: "15px",
  },
  subTitle: {
    fontSize: "1.2rem",
    marginBottom: "15px",
    borderBottom: "2px solid rgba(255,255,255,0.3)",
    display: "inline-block",
    paddingBottom: "5px",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },
  input: {
    padding: "10px",
    borderRadius: "4px",
    border: "none",
    outline: "none",
  },
  textarea: {
    padding: "10px",
    borderRadius: "4px",
    border: "none",
    outline: "none",
    minHeight: "80px",
    resize: "vertical",
  },
  button: {
    padding: "10px",
    borderRadius: "4px",
    border: "none",
    backgroundColor: "#2c3e50",
    color: "#fff",
    cursor: "pointer",
    fontWeight: "bold",
    transition: "background 0.3s",
  },
  bottom: {
    marginTop: "40px",
    textAlign: "center",
    fontSize: "0.9rem",
    opacity: 0.8,
  },
  divider: {
    border: "0",
    borderTop: "1px solid rgba(255,255,255,0.2)",
    marginBottom: "20px",
  }
};

export default Footer;