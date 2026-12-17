import { Toaster as Sonner } from "sonner";

function Toaster(props) {
  return (
    <Sonner
      position="bottom-right"
      toastOptions={{
        style: {
          background: "#1E3557",
          color: "#F7F1E5",
          border: "1px solid rgba(197, 155, 39, 0.45)",
          borderRadius: "4px",
          fontFamily: "var(--font-body)"
        }
      }}
      {...props}
    />
  );
}

export { Toaster };
