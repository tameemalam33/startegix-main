function CoreValues() {
  return (
    <section style={styles.wrapper}>
      <div style={styles.container}>
        <div style={styles.card}>
          <h3>Our Mission</h3>
          <p>Deliver strategic solutions for operational excellence.</p>
        </div>

        <div style={styles.card}>
          <h3>Our Vision</h3>
          <p>Become a trusted global consulting partner.</p>
        </div>

        <div style={styles.card}>
          <h3>Core Values</h3>
          <p>Integrity, Innovation, Commitment, Growth.</p>
        </div>
      </div>
    </section>
  );
}

const styles = {
  wrapper: {
    padding: "80px 60px",
    backgroundColor: "#f8f9fa",
  },
  container: {
    display: "flex",
    justifyContent: "center",
    gap: "40px",
  },
  card: {
    width: "300px",
    padding: "30px",
    backgroundColor: "#fff",
    borderRadius: "10px",
    boxShadow: "0 5px 20px rgba(0,0,0,0.05)",
    border: "1px solid rgba(52,152,219,0.15)",
    textAlign: "center",
  },
};

export default CoreValues;