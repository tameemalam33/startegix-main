function HeroSection() {
  return (
    <section style={styles.wrapper}>
      <p style={styles.smallHeading}>WHAT WE'RE OFFERING!</p>

      <h1 style={styles.mainHeading}>
        Comprehensive Solutions to Drive Your Business Forward
      </h1>

      <div style={styles.cardContainer}>
        <div style={styles.card}>
          <div style={styles.imagePlaceholder}>Image</div>
          <h3>ERP Advisory</h3>
          <p>We assist organizations in selecting the best ERP solution.</p>
          <button style={styles.btn}>Read More</button>
        </div>

        <div style={styles.card}>
          <div style={styles.imagePlaceholder}>Image</div>
          <h3>Internal Audit</h3>
          <p>Strong financial and compliance audit services.</p>
          <button style={styles.btn}>Read More</button>
        </div>

        <div style={styles.card}>
          <div style={styles.imagePlaceholder}>Image</div>
          <h3>Business Consultancy</h3>
          <p>Strategic consulting to drive business growth.</p>
          <button style={styles.btn}>Read More</button>
        </div>
      </div>
    </section>
  );
}

const styles = {
  wrapper: {
    padding: "80px 60px",
    textAlign: "center",
    backgroundColor: "#f8f9fa",
  },
  smallHeading: {
    color: "#3498db",
    fontWeight: "600",
    marginBottom: "10px",
  },
  mainHeading: {
    fontSize: "36px",
    marginBottom: "60px",
  },
  cardContainer: {
    display: "flex",
    justifyContent: "center",
    gap: "30px",
  },
  card: {
    width: "320px",
    backgroundColor: "#fff",
    borderRadius: "8px",
    padding: "20px",
    boxShadow: "0 5px 20px rgba(0,0,0,0.05)",
    border: "1px solid rgba(52,152,219,0.15)",
    textAlign: "left",
  },
  imagePlaceholder: {
    width: "100%",
    height: "180px",
    backgroundColor: "#e5e7eb",
    marginBottom: "15px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  btn: {
    marginTop: "15px",
    padding: "8px 16px",
    background: "linear-gradient(90deg, #2ecc71, #3498db)",
    color: "#fff",
    border: "none",
    borderRadius: "5px",
  },
};

export default HeroSection;