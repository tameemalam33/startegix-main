import { Outlet } from "react-router-dom";

function DashboardLayout() {
  return (
    <div style={styles.wrapper}>
      <Outlet />
    </div>
  );
}

const styles = {
  wrapper: {
    minHeight: "100vh",
    background: "#f5f7fa",
  },
};

export default DashboardLayout;

