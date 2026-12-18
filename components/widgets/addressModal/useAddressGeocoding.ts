"use client";
import { COLORS } from "@/utils/enums";
import { MAP_TILE_CONFIG } from "@/utils/mapConfig";
import "leaflet/dist/leaflet.css";
import type { Map as LeafletMap, Marker as LeafletMarker } from "leaflet";
import { useEffect, useRef, useState } from "react";
import { AddressFormData, StatusMessage } from "@/utils/types";
import { PINCODE_REGEX, isValidIndianPincodeFormat, sanitizeAddressInput, sanitizeAddressLabelInput, sanitizeLettersOnly, sanitizePincodeInput } from "@/utils/helpers";

const stripTrailingIndia = (rawAddress: string): string => {
  const parts = (rawAddress || "").split(", ").filter(Boolean);
  if (parts[parts.length - 1] === "India") parts.pop();
  return parts.join(", ");
};

const buildPostalFallbackAddress = (
  area: string,
  city: string,
  state: string,
  pin: string,
): string => {
  const cleanArea = (area || "").replace(/\s+(S\.O|B\.O|H\.O)\.?$/i, "").trim();
  const uniqueParts: string[] = [];
  for (const part of [cleanArea, city, state, pin]) {
    const trimmed = (part || "").trim();
    if (
      trimmed &&
      !uniqueParts.some((existing) => existing.toLowerCase() === trimmed.toLowerCase())
    ) {
      uniqueParts.push(trimmed);
    }
  }
  return uniqueParts.join(", ");
};

export function useAddressGeocoding(open: boolean, initialData?: any | null) {
  const [isFetchingLocation, setIsFetchingLocation] = useState(false);
  const [isSearchingGeo, setIsSearchingGeo] = useState(false);
  const [pincodeError, setPincodeError] = useState<string>("");
  const [statusMessage, setStatusMessage] = useState<StatusMessage>({
    text: "",
    type: "",
  });

  const [addressData, setAddressData] = useState<AddressFormData>({
    venueType: "HOME",
    fullAddress: "",
    addressLabel: "Home",
    city: "",
    state: "",
    pincode: "",
    latitude: "0",
    longitude: "0",
    isDefault: false,
  });

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<LeafletMap | null>(null);
  const markerRef = useRef<LeafletMarker | null>(null);
  const leafletRef = useRef<typeof import("leaflet") | null>(null);
  const resizeObserverRef = useRef<ResizeObserver | null>(null);
  const exactRef = useRef<boolean>(false);
  const addressDebounceRef = useRef<any>(null);
  const lastSearchedQueryRef = useRef<string>("");
  const pincodeLookupSeqRef = useRef<number>(0);
  const geoSearchSeqRef = useRef<number>(0);

  const initialId = initialData?.id ?? null;

  useEffect(() => {
    if (!open) {
      if (resizeObserverRef.current) {
        resizeObserverRef.current.disconnect();
        resizeObserverRef.current = null;
      }
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        markerRef.current = null;
      }
      return;
    }

    if (initialData) {
      const isEdit = Boolean(initialData.id);
      const hasSpecificStreet = Boolean(initialData.streetName || initialData.addressLine2);
      const constructedAddress =
        initialData.fullAddress ||
        initialData.addressLine1 ||
        (hasSpecificStreet
          ? [
              initialData.streetName,
              initialData.addressLine2,
              initialData.city,
              initialData.state,
              initialData.pincode,
            ]
              .filter(Boolean)
              .join(", ")
          : "");

      setAddressData({
        id: initialData.id,
        venueType: initialData.venueType || "HOME",
        fullAddress: sanitizeAddressInput(constructedAddress),
        addressLabel: sanitizeAddressLabelInput(isEdit
          ? initialData.addressLabel || "Home"
          : initialData.addressLabel || ""),
        streetName: sanitizeAddressInput(initialData.streetName || ""),
        city: sanitizeLettersOnly(initialData.city || ""),
        state: sanitizeLettersOnly(initialData.state || ""),
        pincode: sanitizePincodeInput(initialData.pincode || initialData.zipCode || ""),
        latitude: initialData.latitude ? String(initialData.latitude) : "0",
        longitude: initialData.longitude ? String(initialData.longitude) : "0",
        isDefault: Boolean(initialData.isDefault),
      });
    } else {
      setAddressData({
        venueType: "HOME",
        fullAddress: "",
        addressLabel: "",
        streetName: "",
        city: "",
        state: "",
        pincode: "",
        latitude: "0",
        longitude: "0",
        isDefault: false,
      });
    }

    setPincodeError("");
    setStatusMessage({ text: "", type: "" });
    lastSearchedQueryRef.current = "";

    const timer = setTimeout(() => {
      initMap();
    }, 200);

    return () => {
      clearTimeout(timer);
    };
  }, [open, initialId]);

  const initMap = async () => {
    if (!mapContainerRef.current) return;
    try {
      if (resizeObserverRef.current) {
        resizeObserverRef.current.disconnect();
        resizeObserverRef.current = null;
      }
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        markerRef.current = null;
      }

      const leafletModule = await import("leaflet");
      const L = (leafletModule.default || leafletModule) as typeof import("leaflet");
      leafletRef.current = L;

      const defaultLat =
        initialData?.latitude && Number(initialData.latitude) !== 0
          ? Number(initialData.latitude)
          : 22.9734;
      const defaultLng =
        initialData?.longitude && Number(initialData.longitude) !== 0
          ? Number(initialData.longitude)
          : 78.6569;

      const initialZoom =
        initialData?.latitude && Number(initialData.latitude) !== 0 ? 15 : 4;

      const map = L.map(mapContainerRef.current, {
        center: [defaultLat, defaultLng],
        zoom: initialZoom,
        zoomControl: false,
        dragging: true,
        touchZoom: true,
        tapTolerance: 15,
      });

      L.tileLayer(MAP_TILE_CONFIG.url, {
        attribution: MAP_TILE_CONFIG.attribution,
        maxZoom: MAP_TILE_CONFIG.maxZoom,
        referrerPolicy: MAP_TILE_CONFIG.referrerPolicy,
      } as any).addTo(map);

      L.control.zoom({ position: "topright" }).addTo(map);

      mapInstanceRef.current = map;

      // Ensure tiles render cleanly inside responsive/mobile modals after transitions
      setTimeout(() => map.invalidateSize(), 150);
      setTimeout(() => map.invalidateSize(), 400);
      if (typeof ResizeObserver !== "undefined" && mapContainerRef.current) {
        const ro = new ResizeObserver(() => {
          mapInstanceRef.current?.invalidateSize();
        });
        ro.observe(mapContainerRef.current);
        resizeObserverRef.current = ro;
      }

      if (initialData?.latitude && Number(initialData.latitude) !== 0) {
        placeMarkerOnMap(defaultLat, defaultLng, initialZoom);
      }

      map.on("click", (e) => {
        exactRef.current = true;
        const { lat, lng } = e.latlng;
        setAddressData((prev) => ({
          ...prev,
          latitude: lat.toFixed(6),
          longitude: lng.toFixed(6),
        }));
        placeMarkerOnMap(lat, lng);
        reverseGeocode(lat, lng);
      });
    } catch (_err) {}
  };

  const placeMarkerOnMap = (lat: number, lng: number, zoom?: number) => {
    const map = mapInstanceRef.current;
    const L = leafletRef.current;
    if (!map || !L) return;

    if (!markerRef.current) {
      const pinIcon = L.divIcon({
        className: "poojawala-leaflet-pin",
        html: `<div style="width:28px;height:28px;border-radius:50% 50% 50% 0;background:${COLORS.PRIMARY};transform:rotate(-45deg);border:3px solid #ffffff;box-shadow:0 3px 10px rgba(0,0,0,0.32);display:flex;align-items:center;justify-content:center;"><div style="width:8px;height:8px;border-radius:50%;background:#ffffff;transform:rotate(45deg);"></div></div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 28],
      });

      const marker = L.marker([lat, lng], {
        draggable: true,
        icon: pinIcon,
      }).addTo(map);

      marker.on("dragend", () => {
        const latLng = marker.getLatLng();
        exactRef.current = true;
        setAddressData((prev) => ({
          ...prev,
          latitude: latLng.lat.toFixed(6),
          longitude: latLng.lng.toFixed(6),
        }));
        reverseGeocode(latLng.lat, latLng.lng);
      });
      markerRef.current = marker;
    } else {
      markerRef.current.setLatLng([lat, lng]);
    }

    if (zoom) {
      map.setView([lat, lng], zoom, { animate: true });
    } else {
      map.panTo([lat, lng], { animate: true });
    }
  };

  const reverseGeocode = async (lat: number, lng: number) => {
    setStatusMessage({
      text: "Finding address for this point...",
      type: "info",
    });
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&addressdetails=1&zoom=18&lat=${lat}&lon=${lng}`,
      );
      if (res.ok) {
        const d = await res.json();
        const a = d.address || {};
        const rawCity =
          a.city ||
          a.town ||
          a.village ||
          a.suburb ||
          a.county ||
          a.state_district ||
          a.district ||
          "";

        const displayAddress = stripTrailingIndia(d.display_name || "");

        setAddressData((prev) => ({
          ...prev,
          fullAddress: sanitizeAddressInput(displayAddress),
          city: sanitizeLettersOnly(rawCity).slice(0, 60) || prev.city,
          state: sanitizeLettersOnly(a.state || "").slice(0, 60) || prev.state,
          pincode: sanitizePincodeInput(a.postcode || prev.pincode),
          latitude: lat.toFixed(6),
          longitude: lng.toFixed(6),
        }));
        setStatusMessage({
          text: "Address filled from the selected point.",
          type: "success",
        });
      }
    } catch (err) {
      console.error(err);
      setStatusMessage({
        text: "Location coordinates updated.",
        type: "info",
      });
    }
  };

  const fetchCurrentLocation = () => {
    if (!navigator.geolocation) {
      setStatusMessage({
        text: "Geolocation is not supported by your browser.",
        type: "error",
      });
      return;
    }
    setIsFetchingLocation(true);
    setStatusMessage({ text: "Getting your location...", type: "info" });

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        exactRef.current = true;

        setAddressData((prev) => ({
          ...prev,
          latitude: latitude.toFixed(6),
          longitude: longitude.toFixed(6),
        }));

        placeMarkerOnMap(latitude, longitude, 16);
        await reverseGeocode(latitude, longitude);

        setIsFetchingLocation(false);
      },
      (err) => {
        setIsFetchingLocation(false);
        const msg =
          err.code === 1
            ? "Location permission was denied. Please allow location access."
            : err.code === 2
              ? "Your location is unavailable right now."
              : "Getting location timed out. Try again.";
        setStatusMessage({ text: msg, type: "error" });
      },
      { enableHighAccuracy: true, maximumAge: 0, timeout: 15000 },
    );
  };

  const geoFromFields = async (
    overridePin?: string,
    force = false,
    overrideAddress?: string,
    overrideCity?: string,
  ) => {
    const pin = (
      typeof overridePin === "string" ? overridePin : addressData.pincode || ""
    ).trim();
    const city = (
      typeof overrideCity === "string" ? overrideCity : addressData.city || ""
    ).trim();
    const state = (addressData.state || "").trim();
    const address = (
      typeof overrideAddress === "string"
        ? overrideAddress
        : addressData.fullAddress || ""
    ).trim();

    const validPin = /^\d{6}$/.test(pin);

    if (!address && !city && !validPin) {
      if (force || typeof overridePin === "string") {
        setStatusMessage({
          text: "Enter an address, city or 6-digit pincode first.",
          type: "error",
        });
      }
      return;
    }

    const searchSeq = ++geoSearchSeqRef.current;
    setIsSearchingGeo(true);
    setStatusMessage({ text: "Finding location...", type: "info" });

    try {
      const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
      const isAddressDriven = typeof overrideAddress === "string";
      const isCityDriven = typeof overrideCity === "string";
      const searchQueries: string[] = [];
      if (isCityDriven && city) {
        searchQueries.push(`${city}, India`);
        searchQueries.push(city);
      } else if (address) {
        if (isAddressDriven) {
          // Active field is Full Address: search the newly entered text first without stale city/state/pincode
          searchQueries.push(`${address}, India`);
          searchQueries.push(address);
          const words = address.split(/\s+/);
          if (words.length > 2) {
            searchQueries.push(`${words.slice(1).join(" ")}, India`);
          }
        } else {
          searchQueries.push(
            [address, city, state, validPin ? pin : ""]
              .filter(Boolean)
              .join(", "),
          );
          if (city || state) {
            searchQueries.push([address, city, state].filter(Boolean).join(", "));
          }
          searchQueries.push(address);
          const words = address.split(/\s+/);
          if (words.length > 2) {
            const partialAddress = words.slice(1).join(" ");
            searchQueries.push(
              [partialAddress, city, state].filter(Boolean).join(", "),
            );
          }
        }
      }

      if (validPin && !isCityDriven) {
        searchQueries.push(
          [pin, city, state, "India"].filter(Boolean).join(", "),
        );
        searchQueries.push(pin);
      }

      if (city && !isCityDriven) {
        searchQueries.push([city, state, "India"].filter(Boolean).join(", "));
      }

      let lat: number | null = null;
      let lon: number | null = null;
      let matchedCity = "";
      let matchedState = "";
      let matchedPincode = "";
      let matchedFullAddress = "";

      // Primary Search: Nominatim OpenStreetMap (no token needed, pick highest-importance/city match)
      const PREFERRED_TYPES = new Set([
        "city",
        "town",
        "municipality",
        "administrative",
        "suburb",
        "neighbourhood",
        "quarter",
      ]);

      for (const q of searchQueries) {
        try {
          const nomUrl = `https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=5&countrycodes=in&q=${encodeURIComponent(
            q,
          )}`;
          const res = await fetch(nomUrl);
          if (searchSeq !== geoSearchSeqRef.current) return;
          if (res.ok) {
            const data = await res.json();
            if (searchSeq !== geoSearchSeqRef.current) return;
            if (Array.isArray(data) && data.length > 0) {
              const sorted = [...data].sort((a: any, b: any) => {
                const aType = String(a?.addresstype || a?.type || "").toLowerCase();
                const bType = String(b?.addresstype || b?.type || "").toLowerCase();
                const aPref = PREFERRED_TYPES.has(aType) ? 1 : 0;
                const bPref = PREFERRED_TYPES.has(bType) ? 1 : 0;
                if (aPref !== bPref) return bPref - aPref;
                return Number(b?.importance || 0) - Number(a?.importance || 0);
              });
              const best = sorted[0];
              lat = parseFloat(best.lat);
              lon = parseFloat(best.lon);
              const a = best.address || {};
              matchedCity = sanitizeLettersOnly(
                a.city ||
                  a.town ||
                  a.village ||
                  a.city_district ||
                  a.suburb ||
                  a.county ||
                  a.state_district ||
                  a.district ||
                  "",
              ).slice(0, 60);
              matchedState = sanitizeLettersOnly(a.state || "").slice(0, 60);
              matchedPincode = sanitizePincodeInput(a.postcode || "");
              if (best.display_name) {
                matchedFullAddress = sanitizeAddressInput(
                  stripTrailingIndia(best.display_name),
                );
              }
              break;
            }
          }
        } catch (e) {
          console.error("Nominatim search error:", e);
        }
      }

      // Secondary Fallback Search: Mapbox Geocoding API (when token configured)
      if ((lat === null || lon === null) && token) {
        for (const q of searchQueries) {
          try {
            const mbUrl = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(
              q,
            )}.json?access_token=${token}&country=IN&limit=1`;
            const res = await fetch(mbUrl);
            if (res.ok) {
              const data = await res.json();
              if (data?.features?.length > 0) {
                const feat = data.features[0];
                lon = feat.center[0];
                lat = feat.center[1];
                break;
              }
            }
          } catch (e) {
            console.error("Mapbox fallback error:", e);
          }
        }
      }

      // Tertiary Fallback for 6-digit Pincode
      if (lat === null && validPin) {
        try {
          const postRes = await fetch(
            `https://api.postalpincode.in/pincode/${pin}`,
          );
          if (postRes.ok) {
            const postData = await postRes.json();
            if (
              Array.isArray(postData) &&
              postData[0]?.Status === "Success" &&
              Array.isArray(postData[0]?.PostOffice) &&
              postData[0].PostOffice.length > 0
            ) {
              const po = postData[0].PostOffice[0];
              const fallbackCity = po.District || po.Block || po.Circle || "";
              const fallbackState = po.State || "";
              const nomRes = await fetch(
                `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=in&q=${encodeURIComponent(
                  [fallbackCity, fallbackState, "India"].filter(Boolean).join(", "),
                )}`,
              );
              if (nomRes.ok) {
                const nomData = await nomRes.json();
                if (Array.isArray(nomData) && nomData.length > 0) {
                  lat = parseFloat(nomData[0].lat);
                  lon = parseFloat(nomData[0].lon);
                }
              }
            }
          }
        } catch (postErr) {
          console.error("Postal pincode fallback error:", postErr);
        }
      }

      if (lat === null || lon === null) {
        if (force) {
          setStatusMessage({
            text: "Could not locate exact spot. Click on the map or drag the marker.",
            type: "error",
          });
        } else {
          setStatusMessage({ text: "", type: "" });
        }
        return;
      }

      // If forward search missed city, state, pincode, or fullAddress (e.g. broad city query),
      // reverse-geocode the exact resolved pin coordinate at zoom=18 to populate all fields.
      if (
        !matchedCity ||
        !matchedState ||
        !matchedPincode ||
        (isCityDriven && !matchedFullAddress)
      ) {
        try {
          const revRes = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&addressdetails=1&zoom=18&lat=${lat}&lon=${lon}`,
          );
          if (searchSeq !== geoSearchSeqRef.current) return;
          if (revRes.ok) {
            const revData = await revRes.json();
            const ra = revData?.address || {};
            if (!matchedCity) {
              matchedCity = sanitizeLettersOnly(
                ra.city ||
                  ra.town ||
                  ra.village ||
                  ra.city_district ||
                  ra.suburb ||
                  ra.county ||
                  ra.state_district ||
                  ra.district ||
                  ra.state ||
                  "",
              ).slice(0, 60);
            }
            if (!matchedState) {
              matchedState = sanitizeLettersOnly(ra.state || "").slice(0, 60);
            }
            if (!matchedPincode) {
              matchedPincode = sanitizePincodeInput(ra.postcode || "");
            }
            if (!matchedFullAddress && revData?.display_name) {
              matchedFullAddress = sanitizeAddressInput(
                stripTrailingIndia(revData.display_name),
              );
            }
          }
        } catch (revErr) {
          console.error("Geo fallback reverse lookup error:", revErr);
        }
      }

      setAddressData((prev) => ({
        ...prev,
        fullAddress: isCityDriven
          ? matchedFullAddress || prev.fullAddress
          : prev.fullAddress,
        city: isCityDriven
          ? prev.city
          : isAddressDriven
            ? matchedCity || ""
            : matchedCity || prev.city,
        state:
          isAddressDriven || isCityDriven
            ? matchedState || ""
            : matchedState || prev.state,
        pincode:
          isAddressDriven || isCityDriven
            ? matchedPincode || ""
            : matchedPincode || prev.pincode,
        latitude: lat!.toFixed(6),
        longitude: lon!.toFixed(6),
      }));

      lastSearchedQueryRef.current = isCityDriven
        ? city
        : address || city || pin;
      placeMarkerOnMap(lat, lon, 14);
      setStatusMessage({
        text: "Map pin updated for your address location!",
        type: "success",
      });
    } catch (e: any) {
      console.error(e);
      if (force) {
        setStatusMessage({
          text: "Location search failed. Please try again.",
          type: "error",
        });
      }
    } finally {
      setIsSearchingGeo(false);
    }
  };

  const lookupPincode = async (pin: string) => {
    const lookupSeq = ++pincodeLookupSeqRef.current;
    setIsSearchingGeo(true);
    setPincodeError("");
    setStatusMessage({
      text: "Checking Indian pincode details...",
      type: "info",
    });

    try {
      // 1. Strict Indian Pincode format & circle prefix check
      if (!isValidIndianPincodeFormat(pin)) {
        setPincodeError("Invalid Indian Pincode. Please enter a valid 6-digit Indian postal code.");
        setStatusMessage({
          text: "Invalid Indian Pincode. Please check your pincode.",
          type: "error",
        });
        setAddressData((prev) => ({
          ...prev,
          city: "",
          state: "",
        }));
        return;
      }

      let fetchedCity = "";
      let fetchedState = "";
      let fetchedArea = "";
      let fetchedPlaceName = "";
      let isPostalValid: boolean | null = null;

      // 2. Fetch details from official India Post Pincode API
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 6000);
        const postRes = await fetch(
          `https://api.postalpincode.in/pincode/${pin}`,
          { signal: controller.signal }
        );
        clearTimeout(timeoutId);

        if (lookupSeq !== pincodeLookupSeqRef.current) return;

        if (postRes.ok) {
          const postData = await postRes.json();
          if (lookupSeq !== pincodeLookupSeqRef.current) return;
          if (
            Array.isArray(postData) &&
            postData[0]?.Status === "Success" &&
            Array.isArray(postData[0]?.PostOffice) &&
            postData[0].PostOffice.length > 0
          ) {
            const po = postData[0].PostOffice[0];
            fetchedCity = po.District || po.Block || po.Circle || "";
            fetchedState = po.State || "";
            fetchedArea = po.Name || "";
            isPostalValid = true;
          } else if (
            Array.isArray(postData) &&
            (postData[0]?.Status === "Error" ||
              postData[0]?.Message === "No records found" ||
              postData[0]?.Status === "Failed")
          ) {
            isPostalValid = false;
          }
        }
      } catch (e) {
        console.error("Postal API lookup error:", e);
      }

      if (lookupSeq !== pincodeLookupSeqRef.current) return;

      // 3. If India Post confirmed it does NOT exist, stop immediately
      if (isPostalValid === false) {
        setPincodeError("Invalid Indian Pincode. No postal records found for this pincode.");
        setStatusMessage({
          text: "Invalid Indian Pincode. No records found in India Post.",
          type: "error",
        });
        setAddressData((prev) => ({
          ...prev,
          city: "",
          state: "",
        }));
        return;
      }

      // 4. If postal API was unreachable, strict fallback to Mapbox postcode
      const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || "";
      if (isPostalValid === null) {
        try {
          const mbUrl = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(
            pin
          )}.json?access_token=${token}&country=IN&types=postcode&limit=1`;
          const res = await fetch(mbUrl);
          if (lookupSeq !== pincodeLookupSeqRef.current) return;
          if (res.ok) {
            const data = await res.json();
            if (lookupSeq !== pincodeLookupSeqRef.current) return;
            if (data?.features?.length > 0) {
              const feat = data.features[0];
              if (feat.place_type?.includes("postcode") && feat.text === pin) {
                isPostalValid = true;
                if (feat.place_name) {
                  fetchedPlaceName = stripTrailingIndia(feat.place_name);
                }
                const context = feat.context || [];
                for (const item of context) {
                  if (item.id.startsWith("place") || item.id.startsWith("district")) {
                    if (!fetchedCity) fetchedCity = item.text;
                  }
                  if (item.id.startsWith("region")) {
                    if (!fetchedState) fetchedState = item.text;
                  }
                }
              }
            }
          }
        } catch (e) {
          console.error("Mapbox strict postcode lookup error:", e);
        }

        if (lookupSeq !== pincodeLookupSeqRef.current) return;

        if (!isPostalValid) {
          setPincodeError("Invalid Indian Pincode. No postal records found for this pincode.");
          setStatusMessage({
            text: "Invalid Indian Pincode. Location could not be verified.",
            type: "error",
          });
          setAddressData((prev) => ({
            ...prev,
            city: "",
            state: "",
          }));
          return;
        }
      }

      // Valid Indian Pincode!
      setPincodeError("");

      // 5. Fetch coordinates from Nominatim (primary) with optional Mapbox fallback
      const query = [fetchedArea, fetchedCity, fetchedState, pin, "India"]
        .filter(Boolean)
        .join(", ");

      let lat = 22.9734;
      let lon = 78.6569;
      let foundCoords = false;

      try {
        const nomUrl = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=in&q=${encodeURIComponent(
          query,
        )}`;
        const res = await fetch(nomUrl);
        if (lookupSeq !== pincodeLookupSeqRef.current) return;
        if (res.ok) {
          const data = await res.json();
          if (lookupSeq !== pincodeLookupSeqRef.current) return;
          if (Array.isArray(data) && data.length > 0) {
            lat = parseFloat(data[0].lat);
            lon = parseFloat(data[0].lon);
            foundCoords = true;
            if (!fetchedPlaceName && data[0].display_name) {
              fetchedPlaceName = stripTrailingIndia(data[0].display_name);
            }
          }
        }
      } catch (e) {
        console.error("Nominatim pincode geocode error:", e);
      }

      if (!foundCoords) {
        try {
          const nomPinUrl = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=in&q=${encodeURIComponent(
            `${pin}, India`,
          )}`;
          const res = await fetch(nomPinUrl);
          if (lookupSeq !== pincodeLookupSeqRef.current) return;
          if (res.ok) {
            const data = await res.json();
            if (lookupSeq !== pincodeLookupSeqRef.current) return;
            if (Array.isArray(data) && data.length > 0) {
              lat = parseFloat(data[0].lat);
              lon = parseFloat(data[0].lon);
              foundCoords = true;
              if (!fetchedPlaceName && data[0].display_name) {
                fetchedPlaceName = stripTrailingIndia(data[0].display_name);
              }
            }
          }
        } catch (e) {
          console.error("Nominatim pincode fallback error:", e);
        }
      }

      if (!foundCoords && token) {
        try {
          const mbUrl = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(
            query,
          )}.json?access_token=${token}&country=IN&limit=1`;
          const res = await fetch(mbUrl);
          if (lookupSeq !== pincodeLookupSeqRef.current) return;
          if (res.ok) {
            const data = await res.json();
            if (lookupSeq !== pincodeLookupSeqRef.current) return;
            if (data?.features?.length > 0) {
              const feat = data.features[0];
              lon = feat.center[0];
              lat = feat.center[1];
              foundCoords = true;
              if (feat.place_name) {
                fetchedPlaceName = stripTrailingIndia(feat.place_name);
              }
            }
          }
        } catch (e) {
          console.error("Mapbox pincode fallback error:", e);
        }
      }

      if (lookupSeq !== pincodeLookupSeqRef.current) return;

      const postalFallback = buildPostalFallbackAddress(
        fetchedArea,
        fetchedCity,
        fetchedState,
        pin,
      );
      let resolvedFullAddress =
        fetchedPlaceName && fetchedPlaceName.split(",").length >= 3
          ? fetchedPlaceName
          : postalFallback || fetchedPlaceName;

      if (resolvedFullAddress && !resolvedFullAddress.includes(pin)) {
        resolvedFullAddress = `${resolvedFullAddress}, ${pin}`;
      }

      const nextFullAddress = sanitizeAddressInput(resolvedFullAddress);

      const nextCity = sanitizeLettersOnly(fetchedCity).slice(0, 60);
      const nextState = sanitizeLettersOnly(fetchedState).slice(0, 60);

      setAddressData((prev) => ({
        ...prev,
        pincode: pin,
        city: nextCity || prev.city,
        state: nextState || prev.state,
        fullAddress: nextFullAddress || prev.fullAddress,
        latitude: foundCoords ? lat.toFixed(6) : prev.latitude,
        longitude: foundCoords ? lon.toFixed(6) : prev.longitude,
      }));

      if (foundCoords) {
        placeMarkerOnMap(lat, lon, 15);
      }
      setStatusMessage({
        text: "Address, City, State & coordinates auto-filled from Pincode!",
        type: "success",
      });
    } catch (err) {
      console.error(err);
      if (lookupSeq === pincodeLookupSeqRef.current) {
        setPincodeError("Error verifying pincode. Please try again.");
      }
    } finally {
      if (lookupSeq === pincodeLookupSeqRef.current) {
        setIsSearchingGeo(false);
      }
    }
  };

  const handlePincodeChange = (val: string) => {
    const digitsOnly = sanitizePincodeInput(val);
    setAddressData((prev) => ({ ...prev, pincode: digitsOnly }));

    if (digitsOnly.length < 6) {
      pincodeLookupSeqRef.current += 1;
      setIsSearchingGeo(false);
      setPincodeError("");
      setStatusMessage({ text: "", type: "" });
    } else if (PINCODE_REGEX.test(digitsOnly)) {
      lookupPincode(digitsOnly);
    }
  };

  const handleAddressInputChange = (val: string) => {
    const cleanVal = sanitizeAddressInput(val);
    setAddressData((prev) => ({ ...prev, fullAddress: cleanVal }));

    if (addressDebounceRef.current) {
      clearTimeout(addressDebounceRef.current);
      addressDebounceRef.current = null;
    }

    const trimmed = cleanVal.trim();
    if (!trimmed) {
      lastSearchedQueryRef.current = "";
    } else if (trimmed.length >= 3) {
      addressDebounceRef.current = setTimeout(() => {
        geoFromFields(undefined, false, trimmed);
      }, 1100);
    }
  };

  const handleAddressInputBlur = () => {
    if (addressDebounceRef.current) {
      clearTimeout(addressDebounceRef.current);
      addressDebounceRef.current = null;
    }
    const trimmed = (addressData.fullAddress || "").trim();
    if (trimmed.length >= 3 && lastSearchedQueryRef.current !== trimmed) {
      geoFromFields(undefined, false, trimmed);
    }
  };

  const handleCityInputChange = (val: string) => {
    const cleanVal = sanitizeLettersOnly(val).slice(0, 60);
    setAddressData((prev) => ({ ...prev, city: cleanVal }));

    if (addressDebounceRef.current) {
      clearTimeout(addressDebounceRef.current);
      addressDebounceRef.current = null;
    }

    const trimmed = cleanVal.trim();
    if (!trimmed) {
      lastSearchedQueryRef.current = "";
    } else if (trimmed.length >= 3) {
      addressDebounceRef.current = setTimeout(() => {
        geoFromFields(undefined, false, undefined, trimmed);
      }, 1100);
    }
  };

  const handleCityInputBlur = () => {
    if (addressDebounceRef.current) {
      clearTimeout(addressDebounceRef.current);
      addressDebounceRef.current = null;
    }
    const trimmed = (addressData.city || "").trim();
    if (trimmed.length >= 3 && lastSearchedQueryRef.current !== trimmed) {
      geoFromFields(undefined, false, undefined, trimmed);
    }
  };

  const resetForm = () => {
    setAddressData({
      venueType: "HOME",
      fullAddress: "",
      addressLabel: "Home",
      city: "",
      state: "",
      pincode: "",
      latitude: "0",
      longitude: "0",
      isDefault: false,
    });
    setPincodeError("");
    setStatusMessage({ text: "", type: "" });
    exactRef.current = false;
    lastSearchedQueryRef.current = "";

    if (markerRef.current) {
      markerRef.current.remove();
      markerRef.current = null;
    }
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setView([22.9734, 78.6569], 4, { animate: true });
    }
  };

  return {
    addressData,
    setAddressData,
    statusMessage,
    isFetchingLocation,
    isSearchingGeo,
    mapContainerRef,
    fetchCurrentLocation,
    geoFromFields,
    handlePincodeChange,
    handleAddressInputChange,
    handleAddressInputBlur,
    handleCityInputChange,
    handleCityInputBlur,
    resetForm,
    pincodeError,
  };
};
