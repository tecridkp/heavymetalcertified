import React from "react"
import { View, Text, Link, Svg, Path, Circle } from "@react-pdf/renderer"

const h = React.createElement

// Official ORCID iD icon, superscripted after the author's full name.
export function manualAuthorCover(style, remainder) {
  const icon = h(
    View,
    { key: "icon", style: { marginTop: 0.5, marginLeft: 1.5, marginRight: 1.5 } },
    h(
      Link,
      { src: "https://orcid.org/0000-0002-2348-7259", style: { textDecoration: "none" } },
      h(Svg, { width: 8, height: 8, viewBox: "0 0 256 256" }, [
        h(Circle, { key: "bg", cx: 128, cy: 128, r: 128, fill: "#A6CE39" }),
        h(Path, { key: "id", fill: "#fff", d: "M86.3 186.2H70.9V79.1h15.4v107.1zm22.6-107.1h41.6c39.6 0 57 28.3 57 53.6 0 27.5-21.5 53.6-56.8 53.6h-41.8V79.1zm15.4 93.3h24.5c34.9 0 42.9-26.5 42.9-39.7 0-21.5-13.7-39.7-43.7-39.7h-23.7v79.4z" }),
        h(Circle, { key: "dot", cx: 78.6, cy: 56.8, r: 10.1, fill: "#fff" }),
      ]),
    ),
  )
  const name = h(Text, { key: "name", style }, "Karen Pendergrass")
  if (remainder.startsWith("\n")) {
    return h(View, { key: "t" }, [
      h(View, { key: "row", style: { flexDirection: "row", alignItems: "flex-start" } }, [name, icon]),
      h(Text, { key: "rest", style }, remainder.slice(1)),
    ])
  }
  return h(View, { key: "t", style: { flexDirection: "row", alignItems: "flex-start" } }, [
    name,
    icon,
    h(Text, { key: "rest", style: [style, { flexShrink: 1 }] }, remainder),
  ])
}
