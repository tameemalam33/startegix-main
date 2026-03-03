function Clients() {
  return (
    <section style={styles.wrapper}>
      <h2>Trusted By Leading Businesses</h2>
      <div style={styles.container}>
        <div style={styles.logo}>Client</div>
        <div style={styles.logo}>Client</div>
        <div style={styles.logo}>Client</div>
        <div style={styles.logo}>Client</div>
      </div>
    </section>
  );
}

const styles = {
  wrapper: {
    padding: "80px 60px",
    textAlign: "center",
  },
  container: {
    display: "flex",
    justifyContent: "center",
    gap: "30px",
    marginTop: "30px",
  },
  logo: {
    width: "150px",
    height: "80px",
    backgroundColor: "#f1f1f1",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
};

export default Clients;