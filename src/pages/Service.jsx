function Service() {
  return (
    <div style={styles.container}>
      
      {/* Page Heading */}
      <div style={styles.hero}>
        <h1>Our Services</h1>
        <p>
          We deliver strategic consulting and digital solutions
          that help businesses grow and scale efficiently.
        </p>
      </div>

      {/* Services Grid */}
      <div style={styles.grid}>
        <div style={styles.card}>
          <h3>Business Strategy</h3>
          <p>
            Data-driven strategies to improve performance,
            optimize operations, and accelerate growth.
          </p>
        </div>

        <div style={styles.card}>
          <h3>Digital Transformation</h3>
          <p>
            Modernize your business with digital tools,
            automation, and technology integration.
          </p>
        </div>

        <div style={styles.card}>
          <h3>Market Analysis</h3>
          <p>
            In-depth research and analytics to help you
            understand trends and gain competitive advantage.
          </p>
        </div>

        <div style={styles.card}>
          <h3>Brand Consulting</h3>
          <p>
            Build strong brand identity and positioning
            that resonates with your target audience.
          </p>
        </div>

        <div style={styles.card}>
          <h3>Financial Advisory</h3>
          <p>
            Expert financial planning and risk management
            strategies for sustainable success.
          </p>
        </div>

        <div style={styles.card}>
          <h3>Technology Solutions</h3>
          <p>
            Custom software solutions and IT consulting
            tailored to your business needs.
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
  grid: {
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: "30px",
  },
  card: {
    background: "#e10909",
    width: "280px",
    padding: "25px",
    borderRadius: "12px",
    boxShadow: "0 6px 20px rgba(0,0,0,0.08)",
    transition: "0.3s",
  },
};

export default Service;