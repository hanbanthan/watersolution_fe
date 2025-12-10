import L, { type LatLngExpression } from "leaflet";
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useRef, useState } from "react";

interface MarkerData {
    id: number;
    position: LatLngExpression;
}

interface EdgeData {
    id: number;
    fromId: number;
    toId: number;
}

const defaultIcon = L.icon({
    iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
});

const MapEvents = ({
    onAddMarker,
    linkingId,
    setLinkingId,
    setStatus
}: {
    onAddMarker: (latlng: L.LatLng) => void,
    linkingId: number | null,
    setLinkingId: (id: number | null) => void,
    setStatus: (msg: string) => void
}) => {
    useMapEvents({
        click(e) {
            if (linkingId !== null) {
                // If in linking mode, clicking empty map CANCELS the link
                setLinkingId(null);
                setStatus("Link cancelled. Click map to add marker.");
            } else {
                // Normal mode: Add marker
                onAddMarker(e.latlng);
                setStatus(`Added marker at: ${e.latlng.lat.toFixed(4)}, ${e.latlng.lng.toFixed(4)}`);
            }
        },
    });
    return null;
};

const MarkerList = ({
    markers,
    edges,
    onRemoveMarker,
    linkingId,
    setLinkingId,
    setEdges,
    setStatus
}: {
    markers: MarkerData[],
    edges: EdgeData[],
    onRemoveMarker: (id: number) => void,
    linkingId: number | null,
    setLinkingId: (id: number | null) => void,
    setEdges: (edges: EdgeData[]) => void,
    setStatus: (msg: string) => void
}) => {
    const linkingIdRef = useRef(linkingId);

    useEffect(() => {
        linkingIdRef.current = linkingId;
    }, [linkingId]);

    const handleCompleteLink = (targetId: number) => {
        const currentLinkingId = linkingIdRef.current;

        if (currentLinkingId === null) return;
        if (currentLinkingId === targetId) return;

        // Check if edge already exists
        const exists = edges.some(e =>
            (e.fromId === currentLinkingId && e.toId === targetId) ||
            (e.fromId === targetId && e.toId === currentLinkingId)
        );

        if (!exists) {
            const newEdge: EdgeData = { id: Date.now(), fromId: currentLinkingId, toId: targetId };
            setEdges([...edges, newEdge]);
            setStatus("Connected! Edge created.");
        } else {
            setStatus("Connection already exists.");
        }

        setLinkingId(null); // Exit linking mode
    };
    return (
        <>
            {edges.map((edge) => {
                const from = markers.find(m => m.id === edge.fromId);
                const to = markers.find(m => m.id === edge.toId);
                if (!from || !to) return null;

                return (
                    <Polyline
                        key={`edge-${edge.id}`}
                        positions={[from.position, to.position]}
                        pathOptions={{ color: 'blue', weight: 4, opacity: 0.6 }}
                    />
                );
            })}

            {markers.map((marker) => (
                <Marker
                    key={`marker-${marker.id}`}
                    position={marker.position}
                    draggable={true}
                    opacity={linkingId === marker.id ? 0.5 : 1} // Visual feedback for start node
                    eventHandlers={{
                        moveend(e) {
                            const { lat, lng } = e.target.getLatLng();
                            setStatus(`Moved marker to: ${lat.toFixed(4)}, ${lng.toFixed(4)}`);
                        },
                        click: (e) => {
                            if (linkingId !== null && linkingId !== marker.id) {
                                // If in linking mode and clicked a DIFFERENT marker, complete the link
                                e.originalEvent.stopPropagation();
                                e.target.closePopup(); // Don't open popup
                                handleCompleteLink(marker.id);
                            } else {
                                setStatus(`Selected Marker ID: ${marker.id}`);
                            }
                        }
                    }}
                >
                    {/* Only show popup if NOT linking */}
                    {linkingId === null && (
                        <Popup>
                            <div className="flex flex-col gap-2">
                                <span className="font-bold text-sm">ID: {marker.id}</span>
                                <div className="flex gap-2">
                                    <button
                                        className="bg-blue-600 text-white px-2 py-1 rounded text-xs hover:bg-blue-700"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setLinkingId(marker.id);
                                            setStatus("Select another marker to connect.");
                                        }}
                                    >
                                        Connect 🔗
                                    </button>
                                    <button
                                        className="bg-red-500 text-white px-2 py-1 rounded text-xs hover:bg-red-600"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onRemoveMarker(marker.id);
                                            setStatus("Marker deleted 🗑️");
                                        }}
                                    >
                                        Delete 🗑️
                                    </button>
                                </div>
                            </div>
                        </Popup>
                    )}
                </Marker>
            ))}
        </>
    );
};

export const WaterMap = () => {
    const center: LatLngExpression = [21.0278, 105.8342]; // Hanoi

    const [markers, setMarkers] = useState<MarkerData[]>([]);
    const [edges, setEdges] = useState<EdgeData[]>([]);
    const [linkingId, setLinkingId] = useState<number | null>(null);
    const [statusText, setStatusText] = useState("Click on the map to add a marker.");

    const handleAddMarker = (latlng: L.LatLng) => {
        const newMarker: MarkerData = {
            id: Date.now(),
            position: [latlng.lat, latlng.lng],
        };
        setMarkers((prev) => [...prev, newMarker]);
    };

    const handleRemoveMarker = (id: number) => {
        setMarkers((prev) => prev.filter((m) => m.id !== id));
        setEdges((prev) => prev.filter(e => e.fromId !== id && e.toId !== id));
    };

    return (
        <div className="absolute inset-0">
            <div
                className="absolute bottom-8 left-8 bg-white/90 p-4 rounded-lg shadow-lg z-[1000] max-w-sm pointer-events-none"
                style={{ backdropFilter: 'blur(4px)' }}
            >
                <h3 className="font-bold text-gray-800 mb-1 text-sm uppercase tracking-wide">Map Status</h3>
                <p className="text-sm text-gray-700 font-medium">{statusText}</p>
            </div>

            <MapContainer
                center={center}
                zoom={13}

            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                <MapEvents
                    onAddMarker={handleAddMarker}
                    linkingId={linkingId}
                    setLinkingId={setLinkingId}
                    setStatus={setStatusText}
                />
                <MarkerList
                    markers={markers}
                    edges={edges}
                    onRemoveMarker={handleRemoveMarker}
                    linkingId={linkingId}
                    setLinkingId={setLinkingId}
                    setEdges={setEdges}
                    setStatus={setStatusText}
                />
            </MapContainer>
        </div>
    )
}