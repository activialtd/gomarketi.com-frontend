import React from "react";
import { View, StyleSheet, useWindowDimensions } from "react-native";
import { ProductCard } from "./ProductCard";
import { ProductCardSkeleton } from "./Skeleton";
import { Product } from "../../lib/types";
import { space } from "../../theme/tokens";

const GAP = 12;

/** Card width for a two-column grid inside the screen's side gutters. */
export function useGridCardWidth(gutter: number = space.gutter) {
  const { width } = useWindowDimensions();
  return Math.floor((width - gutter * 2 - GAP) / 2);
}

/**
 * Two-column product grid. Plain Views rather than a FlatList, so it can sit
 * inside a screen's own ScrollView; `skeletons` draws placeholders of the
 * same shape while the first page loads.
 */
export function ProductGrid({
  products,
  onAdd,
  onOpen,
  skeletons = 0,
  showVendor = true,
  gutter,
}: {
  products: Product[];
  onAdd?: (p: Product) => void;
  onOpen?: (p: Product) => void;
  skeletons?: number;
  showVendor?: boolean;
  gutter?: number;
}) {
  const w = useGridCardWidth(gutter);
  return (
    <View style={s.grid}>
      {products.map((p, i) => (
        <ProductCard key={p.id} product={p} width={w} index={i} onAdd={onAdd} onOpen={onOpen} showVendor={showVendor} />
      ))}
      {Array.from({ length: skeletons }).map((_, i) => (
        <ProductCardSkeleton key={`sk${i}`} width={w} />
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  grid: { flexDirection: "row", flexWrap: "wrap", gap: GAP },
});
