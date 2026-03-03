function About() {
  return (
    <div style={styles.container}>
      <div style={styles.hero}>
        <h1>About Startegix</h1>
        <p>
          We help businesses grow through strategic consulting,
          digital transformation, and innovation.
        </p>
      </div>

      <div style={styles.section}>
        <h2>Our Story</h2>
        <p>
          Startegix was founded to bridge the gap between strategy and execution.
          We partner with organizations to create impactful, scalable solutions.
        </p>
      </div>

      <div style={styles.grid}>
        <div style={styles.card}>
          <h3>Our Mission</h3>
          <p>
            Deliver measurable business growth through smart, modern solutions.
          </p>
        </div>

        <div style={styles.card}>
          <h3>Our Vision</h3>
          <p>
            Become a trusted global consulting partner for innovation and excellence.
          </p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    padding: "60px 80px",
    background: "#f8f9fb",
    minHeight: "80vh",
  },
  hero: {
    textAlign: "center",
    marginBottom: "60px",
  },
  section: {
    textAlign: "center",
    marginBottom: "60px",
  },
  grid: {
    display: "flex",
    justifyContent: "center",
    gap: "30px",
    flexWrap: "wrap",
  },
  card: {
    background: "#fff",
    padding: "25px",
    width: "280px",
    borderRadius: "12px",
    boxShadow: "0 6px 20px rgba(0,0,0,0.08)",
  },
};

export default About;