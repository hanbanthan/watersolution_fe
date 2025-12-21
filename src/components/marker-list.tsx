import { useEffect, useRef } from "react";
import { GiValve } from "react-icons/gi";
import { Marker, Polyline, Popup } from "react-leaflet";
import { NodeType } from "../enums/node-type";
import { formatDate } from "../utils/format";
import { renderToString } from "react-dom/server";
import type { Edge } from "../types/edge";
import type { Node } from "../types/node";
import { IoIosSpeedometer } from "react-icons/io";
import L from "leaflet";
import { EdgeType } from "../enums/edge-type";
// Create custom div icon using React Icons
const createReactIcon = (IconComponent: any, color: string, size: number = 32) => {
    const iconHtml = renderToString(
        <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: `${size}px`,
            height: `${size}px`
        }}>
            <IconComponent style={{
                color,
                fontSize: `${size}px`,
                filter: 'drop-shadow(0px 2px 4px rgba(0,0,0,0.3))'
            }} />
        </div>
    );

    return L.divIcon({
        html: iconHtml,
        className: 'custom-react-icon',
        iconSize: [size, size],
        iconAnchor: [size / 2, size],
        popupAnchor: [0, -size],
    });
};

// Icon configuration for each node type using React Icons
const nodeIcons = {
    [NodeType.VALVE]: {
        active: createReactIcon(GiValve, '#1E88E5', 36), // water blue
    },
    [NodeType.METER]: {
        active: createReactIcon(IoIosSpeedometer, '#455A64', 36), // blue-grey
    },
};



// Helper function to get the appropriate icon for a node
const getNodeIcon = (node: Node) => {
    const iconSet = nodeIcons[node.type];
    return iconSet.active;
};

export interface MarkerListProps {
    nodes: Node[];
    edges: Edge[];
    onNodeDeleted: (node: Node) => void;
    onNodeMoved: (node: Node, newLat: number, newLng: number) => void;
    onNodeTypeChanged: (node: Node, newType: NodeType) => void;
    onEdgeTypeChanged: (edge: Edge, newType: EdgeType) => void;
    onEdgeDeleted: (edgeId: number) => void;
    linkingId: number | null;
    setLinkingId: (id: number | null) => void;
    onEdgeCreated: (fromId: number, toId: number) => void;
    setStatus: (msg: string) => void;
}

export const MarkerList = ({
    nodes,
    edges,
    onNodeDeleted,
    onNodeMoved,
    onNodeTypeChanged,
    onEdgeCreated,
    onEdgeTypeChanged,
    onEdgeDeleted,
    linkingId,
    setLinkingId,
    setStatus
}: MarkerListProps) => {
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
            (e.nodeFromId === currentLinkingId && e.nodeToId === targetId) ||
            (e.nodeFromId === targetId && e.nodeToId === currentLinkingId)
        );

        if (!exists) {
            onEdgeCreated(currentLinkingId, targetId);
            setStatus("Connected! Edge created.");
        } else {
            setStatus("Connection already exists.");
        }

        setLinkingId(null); // Exit linking mode
    };

    return (
        <>
            {/* Render edges as polylines - keep edges even if nodes are deleted */}
            {edges.map((edge) => {
                const fromNode = nodes.find(n => n.id === edge.nodeFromId);
                const toNode = nodes.find(n => n.id === edge.nodeToId);

                // Skip if nodes don't exist (missing from data)
                if (!fromNode || !toNode) return null;

                return (
                    <Polyline
                        key={`edge-${edge.id}`}
                        positions={[
                            [fromNode.latitude, fromNode.longitude],
                            [toNode.latitude, toNode.longitude]
                        ]}
                        pathOptions={{
                            color: edge.type === EdgeType.GOOD ? 'blue' : 'red',
                            weight: 4,
                            opacity: 0.6
                        }}
                        eventHandlers={{
                            click: (e) => {
                                e.originalEvent.stopPropagation();
                                setStatus(`Edge ${edge.id} deleted`);
                            },
                            mouseover: (e) => {
                                e.target.setStyle({ weight: 6, opacity: 0.8 });
                            },
                            mouseout: (e) => {
                                e.target.setStyle({ weight: 4, opacity: 0.6 });
                            }
                        }}
                    >
                        <Popup>
                            <div className="flex flex-col gap-2">
                                <span className="font-bold text-sm">Edge ID: {edge.id}</span>
                                {/* Edge Type Dropdown */}
                                <div className="flex flex-col gap-1">
                                    <label className="text-xs text-gray-600 font-semibold">Type:</label>
                                    <select
                                        className="text-xs px-2 py-1 border rounded"
                                        value={edge.type}
                                        onChange={(e) => {
                                            e.stopPropagation();
                                            const newType = e.target.value as EdgeType;
                                            onEdgeTypeChanged(edge, newType);
                                            setStatus(`Edge ${edge.id} type changed to ${newType}`);
                                        }}
                                    >
                                        <option value={EdgeType.GOOD}>{EdgeType.GOOD}</option>
                                        <option value={EdgeType.MAINTENANCE}>{EdgeType.MAINTENANCE}</option>
                                    </select>
                                </div>
                        
                                <span className="text-xs text-gray-500">
                                    From: Node {edge.nodeFromId} → To: Node {edge.nodeToId}
                                </span>
                                <span className="text-xs text-gray-500">Created at: {edge.createdAt}</span>
                                <span className="text-xs text-gray-500">Created by: {edge.createdBy}</span>
                                <span className="text-xs text-gray-500">Updated at: {edge.updatedAt ? formatDate(edge.updatedAt) : 'N/A'}</span>
                                <span className="text-xs text-gray-500">Updated by: {edge.updatedBy ? edge.updatedBy : 'N/A'}</span>
                                <button
                                    className="bg-red-500 text-white px-2 py-1 rounded text-xs hover:bg-red-600"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onEdgeDeleted(edge.id);
                                        setStatus(`Edge ${edge.id} deleted`);
                                    }}
                                >
                                    Delete Edge
                                </button>
                            </div>
                        </Popup>
                    </Polyline>
                );
            })}

            {/* Render all nodes - active and deleted with different icons */}
            {nodes.map((node) => (
                <Marker
                    key={`node-${node.id}`}
                    position={[node.latitude, node.longitude]}
                    icon={getNodeIcon(node)}
                    draggable={true}
                    opacity={linkingId === node.id ? 0.5 : 1}
                    eventHandlers={{
                        dragend(e) {
                            if (true) {
                                const { lat, lng } = e.target.getLatLng();
                                onNodeMoved(node, lat, lng);
                                setStatus(`Moved node to: ${lat.toFixed(4)}, ${lng.toFixed(4)}`);
                            }
                        },
                        click: (e) => {
                            if (linkingId !== null && linkingId !== node.id) {
                                // Complete the link
                                e.originalEvent.stopPropagation();
                                e.target.closePopup();
                                handleCompleteLink(node.id);
                            } else {
                                setStatus(`Selected Node ID: ${node.id} (${node.type})`);
                            }
                        }
                    }}
                >
                    {linkingId === null && (
                        <Popup>
                            <div className="flex flex-col gap-2">
                                <span className="font-bold text-sm">ID: {node.id}</span>

                                {/* Node Type Dropdown */}
                                <div className="flex flex-col gap-1">
                                    <label className="text-xs text-gray-600 font-semibold">Type:</label>
                                    <select
                                        className="text-xs px-2 py-1 border rounded"
                                        value={node.type}
                                        onChange={(e) => {
                                            e.stopPropagation();
                                            const newType = e.target.value as NodeType;
                                            onNodeTypeChanged(node, newType);
                                            setStatus(`Node ${node.id} type changed to ${newType}`);
                                        }}
                                    >
                                        <option value={NodeType.VALVE}>{NodeType.VALVE}</option>
                                        <option value={NodeType.METER}>{NodeType.METER}</option>
                                    </select>
                                </div>

                                <span className="text-xs text-gray-500">
                                    Lat: {node.latitude?.toFixed(4)}, Lng: {node.longitude?.toFixed(4)}
                                </span>
                                <span className="text-xs text-gray-500">Created at: {formatDate(node.createdAt)}</span>
                                <span className="text-xs text-gray-500">Updated at: {node.updatedAt ? formatDate(node.updatedAt) : 'N/A'}</span>
                                <span className="text-xs text-gray-500">Created by: {node.createdBy}</span>
                                <span className="text-xs text-gray-500">Updated by: {node.updatedBy ? node.updatedBy : 'N/A'}</span>

                                <div className="flex gap-2">
                                    <button
                                        className="bg-blue-600 text-white px-2 py-1 rounded text-xs hover:bg-blue-700"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setLinkingId(node.id);
                                            setStatus("Select another node to connect.");
                                        }}
                                    >
                                        Connect
                                    </button>
                                    <button
                                        className="bg-red-500 text-white px-2 py-1 rounded text-xs hover:bg-red-600"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onNodeDeleted(node);
                                            setStatus("Node deleted");
                                        }}
                                    >
                                        Delete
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