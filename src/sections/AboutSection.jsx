function AboutSection() {
  return (
    <section style={styles.wrapper}>
      <div style={styles.container}>
        <div style={styles.left}>
          <p style={styles.smallHeading}>ABOUT US</p>
          <h2 style={styles.heading}>
            We Make Business Operations Smooth And Simple!
          </h2>
          <p style={styles.text}>
            Expert advisory services ensuring smooth operations
            and long-term business success.
          </p>
          <button style={styles.button}>Learn More</button>
        </div>

        <div style={styles.right}>
          <div style={styles.imagePlaceholder}>Image</div>
        </div>
      </div>
    </section>
  );
}

const styles = {
  wrapper: {
    padding: "100px 60px",
  },
  container: {
    display: "flex",
    alignItems: "center",
    gap: "50px",
  },
  left: { flex: 1 },
  right: { flex: 1 },
  smallHeading: {
    color: "#3498db",
    fontWeight: "600",
  },
  heading: {
    fontSize: "32px",
    margin: "20px 0",
  },
  text: {
    color: "#555",
    lineHeight: "1.6",
    marginBottom: "25px",
  },
  button: {
    padding: "10px 20px",
    background: "linear-gradient(90deg, #2ecc71, #3498db)",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
  },
  imagePlaceholder: {
    width: "100%",
    height: "350px",
    backgroundColor: "#e5e7eb",
    borderRadius: "10px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
};

export default AboutSection;