import { Link } from "react-router-dom";

export default function Brand({ large = false, asLink = false }) {
  const inner = (
    <>
      <span className="wm">starapple<i>.</i></span>
      <small>APPS LLC</small>
    </>
  );
  const cls = "brand" + (large ? " brand-lg" : "");
  return asLink ? <Link to="/" className={cls}>{inner}</Link> : <div className={cls}>{inner}</div>;
}
