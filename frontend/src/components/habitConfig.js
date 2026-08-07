import {
  Footprints,
  Bike,
  Bus,
  Users,
  Zap,
  Plug,
  Sun,
  Wind,
  Thermometer,
  Salad,
  Apple,
  UtensilsCrossed,
  Coffee,
  Recycle,
  Sprout,
  ShoppingBag,
  Ban,
} from "lucide-react";

// ---- Tap-to-log categories (self-reported, capped per day) ----
export const CATEGORIES = {
  energy: {
    label: "Energy",
    color: "#E8A33D",
    Icon: Zap,
    chips: [
      { label: "Unplugged devices", pts: 4, Icon: Plug },
      { label: "Used natural light", pts: 3, Icon: Sun },
      { label: "Air-dried laundry", pts: 5, Icon: Wind },
      { label: "Lowered thermostat", pts: 4, Icon: Thermometer },
    ],
  },
  food: {
    label: "Food",
    color: "#7FB069",
    Icon: Salad,
    chips: [
      { label: "Vegetarian meal", pts: 8, Icon: Salad },
      { label: "Local produce", pts: 5, Icon: Apple },
      { label: "Zero food waste", pts: 6, Icon: UtensilsCrossed },
      { label: "Reusable cup", pts: 3, Icon: Coffee },
    ],
  },
  waste: {
    label: "Waste",
    color: "#B08968",
    Icon: Recycle,
    chips: [
      { label: "Recycled", pts: 5, Icon: Recycle },
      { label: "Composted", pts: 6, Icon: Sprout },
      { label: "Reusable bag", pts: 3, Icon: ShoppingBag },
      { label: "Refused single-use", pts: 4, Icon: Ban },
    ],
  },
};

export const DAILY_CAP_PER_CHIP = 3; // prevents inflating self-reported taps
export const RING_TARGET = 3; // logs per category to fill the header ring

// ---- GPS-tracked transport (verified) ----
export const TRANSPORT_COLOR = "#5B9BD9";
export const TRANSPORT_MODES = {
  walk: { label: "Walk", Icon: Footprints, ptsPerKm: 12, maxKmh: 8 },
  cycle: { label: "Cycle", Icon: Bike, ptsPerKm: 8, maxKmh: 30 },
  transit: { label: "Public transit", Icon: Bus, ptsPerKm: 5, maxKmh: 70 },
};
export const MIN_LOGGABLE_KM = 0.1;

// ---- Geolocation utilities ----

// Haversine formula — distance between two lat/lng points, in kilometers
export function haversineDistance(a, b) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  return R * c;
}

// Total distance across a trail of {lat, lng} points, in km
export function trailDistance(points) {
  if (points.length < 2) return 0;
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    total += haversineDistance(points[i - 1], points[i]);
  }
  return total;
}

// Filters out GPS noise — ignores jumps that imply an unrealistic speed
export function isRealisticJump(prev, next, maxKmh = 40) {
  const distKm = haversineDistance(prev, next);
  const hours = (next.t - prev.t) / 1000 / 60 / 60;
  if (hours <= 0) return false;
  return distKm / hours <= maxKmh;
}

// Wraps navigator.geolocation.watchPosition with sane defaults for a walk/cycle session
export function startGeoWatch(onUpdate, onError) {
  if (!("geolocation" in navigator)) {
    onError?.(new Error("Geolocation is not supported on this device"));
    return null;
  }
  return navigator.geolocation.watchPosition(
    (pos) => {
      onUpdate({
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
        t: pos.timestamp,
        accuracy: pos.coords.accuracy,
      });
    },
    (err) => onError?.(err),
    { enableHighAccuracy: true, maximumAge: 2000, timeout: 10000 },
  );
}

export function stopGeoWatch(watchId) {
  if (watchId != null && "geolocation" in navigator) {
    navigator.geolocation.clearWatch(watchId);
  }
}
