import { Search, Settings2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { subscribePendingProducts } from "../../services/productService";
import type { ProductDoc } from "../../types/product";

export function TopBar() {
  const [pendingProducts, setPendingProducts] = useState<
    Array<{ id: string } & ProductDoc>
  >([]);
  const [pendingError, setPendingError] = useState<string | null>(null);
  const previousCountRef = useRef(0);

  useEffect(() => {
    const unsub = subscribePendingProducts(
      (items) => {
        setPendingProducts(items);

        // optional browser tab title hint
        if (items.length > 0) {
          document.title = `(${items.length}) Deler Admin`;
        } else {
          document.title = "Deler Admin";
        }

        previousCountRef.current = items.length;
      },
      (error) => {
        setPendingError(error.message ?? "Failed to load pending products");
      },
    );

    return () => unsub();
  }, []);

  const pendingCount = pendingProducts.length;
  const [openNotifications, setOpenNotifications] = useState(false);
  const latestPending = useMemo(
    () => pendingProducts.slice(0, 5),
    [pendingProducts],
  );

  return (
    <header
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "12px 18px",
        borderBottom: "1px solid rgba(255,255,255,0.08)",
        background: "var(--panel)",
      }}
    >
      <div style={{ flex: 1, maxWidth: 520 }}>
        <div style={{ position: "relative" }}>
          <Search
            size={16}
            style={{ position: "absolute", left: 12, top: 12, opacity: 0.7 }}
          />
          <input
            className="input"
            placeholder="Search anything…"
            style={{ paddingLeft: 36 }}
          />
        </div>
      </div>

      <button className="btn btnPrimary">+ New</button>

      <div style={{ position: "relative" }}>
        <button
          className="iconBtn"
          title="Pending product approvals"
          onClick={() => setOpenNotifications((v) => !v)}
          style={{
            position: "relative",
            width: 44,
            height: 44,
            borderRadius: 14,
            border: "1px solid rgba(255,255,255,0.10)",
            background: "rgba(255,255,255,0.04)",
            color: "white",
            cursor: "pointer",
          }}
        >
          🔔
          {pendingCount > 0 && (
            <span
              style={{
                position: "absolute",
                top: -6,
                right: -6,
                minWidth: 20,
                height: 20,
                padding: "0 6px",
                borderRadius: 999,
                background: "#ef4444",
                color: "white",
                fontSize: 11,
                fontWeight: 800,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 0 0 3px rgba(8,15,40,1)",
              }}
            >
              {pendingCount > 99 ? "99+" : pendingCount}
            </span>
          )}
        </button>

        {openNotifications && (
          <div
            style={{
              position: "absolute",
              top: 54,
              right: 0,
              width: 360,
              borderRadius: 16,
              border: "1px solid rgba(255,255,255,0.10)",
              background: "#10182d",
              boxShadow: "0 24px 60px rgba(0,0,0,0.35)",
              overflow: "hidden",
              zIndex: 100,
            }}
          >
            <div
              style={{
                padding: 14,
                borderBottom: "1px solid rgba(255,255,255,0.08)",
                fontWeight: 800,
              }}
            >
              Pending approvals ({pendingCount})
            </div>

            <div style={{ maxHeight: 360, overflowY: "auto" }}>
              {pendingError ? (
                <div style={{ padding: 14, color: "#fca5a5" }}>
                  {pendingError}
                </div>
              ) : latestPending.length === 0 ? (
                <div style={{ padding: 14, color: "var(--muted)" }}>
                  No pending products.
                </div>
              ) : (
                latestPending.map((item) => (
                  <Link
                    key={item.id}
                    to={`/products/${item.id}`}
                    onClick={() => setOpenNotifications(false)}
                    style={{
                      display: "block",
                      padding: 14,
                      textDecoration: "none",
                      color: "white",
                      borderBottom: "1px solid rgba(255,255,255,0.06)",
                    }}
                  >
                    <div style={{ fontWeight: 700 }}>
                      {item.productName || item.id}
                    </div>
                    <div
                      style={{
                        fontSize: 12,
                        color: "var(--muted)",
                        marginTop: 4,
                      }}
                    >
                      {item.productTypeLabel || "—"} •{" "}
                      {item.productCategoryLabel || item.productCategory || "—"}
                    </div>
                    <div
                      style={{
                        fontSize: 12,
                        color: "var(--muted)",
                        marginTop: 4,
                      }}
                    >
                      ownerUid: {item.ownerUid}
                    </div>
                  </Link>
                ))
              )}
            </div>

            <Link
              to="/products"
              onClick={() => setOpenNotifications(false)}
              style={{
                display: "block",
                padding: 14,
                textAlign: "center",
                textDecoration: "none",
                color: "#86efac",
                fontWeight: 700,
              }}
            >
              View all products
            </Link>
          </div>
        )}
      </div>

      <button className="btn" title="Settings">
        <Settings2 size={16} />
      </button>

      <div
        title="Admin"
        style={{
          width: 34,
          height: 34,
          borderRadius: 999,
          background: "rgba(255,255,255,0.10)",
          border: "1px solid rgba(255,255,255,0.10)",
          display: "grid",
          placeItems: "center",
          fontWeight: 900,
        }}
      >
        A
      </div>
    </header>
  );
}
