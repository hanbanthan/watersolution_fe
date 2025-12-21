import L, { type LatLngExpression } from "leaflet";
import { MapContainer, TileLayer, useMapEvents, ZoomControl } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { useState } from "react";
import type { Node } from "../types/node";
import type { Edge } from "../types/edge";
import { createNode, deleteNode, updateNode } from "../services/node";
import { NodeType } from "../enums/node-type";
import { EdgeType } from "../enums/edge-type";
import { createEdge, deleteEdge, updateEdge } from "../services/edge";
import { MarkerList } from "./marker-list";
import { IoIosSpeedometer } from "react-icons/io";
import { GiValve } from "react-icons/gi";

interface MapEventsProps {
    onAddNode: (latlng: L.LatLng) => void;
    linkingId: number | null;
    setLinkingId: (id: number | null) => void;
    setStatus: (msg: string) => void;
}

const MapEvents = ({
    onAddNode,
    linkingId,
    setLinkingId,
    setStatus
}: MapEventsProps) => {
    useMapEvents({
        click(e) {
            if (linkingId !== null) {
                // If in linking mode, clicking empty map CANCELS the link
                setLinkingId(null);
                setStatus("Link cancelled. Click map to add marker.");
            } else {
                // Normal mode: Add marker
                onAddNode(e.latlng);
            }
        },
    });
    return null;
};

interface WaterMapProps {
    nodes: Node[];
    edges: Edge[];
    isLoading: boolean;
    error: string | null;
    onNodeCreated: (node: Node) => void;
    onNodeDeleted: (node: Node) => void;
    onNodeUpdated: (node: Node) => void;
    onEdgeCreated: (edge: Edge) => void;
    onEdgeUpdated: (edge: Edge) => void;
    onEdgeDeleted: (edgeId: number) => void;
}

export const WaterMap: React.FC<WaterMapProps> = ({
    nodes,
    edges,
    isLoading,
    error,
    onNodeCreated,
    onNodeDeleted,
    onNodeUpdated,
    onEdgeCreated,
    onEdgeUpdated,
    onEdgeDeleted
}) => {
    const center: LatLngExpression = [21.0278, 105.8342]; // Hanoi

    const [linkingId, setLinkingId] = useState<number | null>(null);
    const [statusText, setStatusText] = useState("Click on the map to add a node.");

    const handleNodeCreated = async (latlng: L.LatLng) => {
        try {
            const newNode = await createNode(latlng.lat, latlng.lng, NodeType.METER);
            onNodeCreated(newNode);
            setStatusText(`Node created at: ${latlng.lat.toFixed(4)}, ${latlng.lng.toFixed(4)} (${NodeType.METER.toString()})`);
        } catch (error) {
            setStatusText(`Error creating node: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    };

    const handleNodeDeleted = async (node: Node) => {
        try {
            await deleteNode(node.id);
            onNodeDeleted(node);
            setStatusText(`Node ${node.id} deleted`);
        } catch (error) {
            setStatusText(`Error deleting node: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    };

    const handleNodeMoved = async (node: Node, newLat: number, newLng: number) => {
        try {
            const updatedNode = await updateNode(node.id, newLat, newLng, node.type);
            onNodeUpdated(updatedNode);
        } catch (error) {
            setStatusText(`Error updating node: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    };

    const handleNodeTypeChanged = async (node: Node, newType: NodeType) => {
        try {
            const updatedNode = await updateNode(node.id, node.latitude, node.longitude, newType);
            onNodeUpdated(updatedNode);
            setStatusText(`Node ${node.id} type changed to ${newType}`);
        } catch (error) {
            setStatusText(`Error changing node type: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    };

    const handleEdgeTypeChanged = async (edge: Edge, newType: EdgeType) => {
        try {
            const updatedEdge = await updateEdge(edge.id, edge.nodeFromId, edge.nodeToId, newType);
            onEdgeUpdated(updatedEdge);
            setStatusText(`Edge ${edge.id} type changed to ${newType}`);
        } catch (error) {
            setStatusText(`Error changing edge type: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    };

    const handleEdgeCreated = async (nodeFromId: number, nodeToId: number) => {
        try {
            const newEdge = await createEdge(nodeFromId, nodeToId, EdgeType.GOOD);
            onEdgeCreated(newEdge);
            setStatusText(`Edge created between nodes ${nodeFromId} and ${nodeToId}`);
        } catch (error) {
            setStatusText(`Error creating edge: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    };

    const handleEdgeDeleted = async (edgeId: number) => {
        try {
            await deleteEdge(edgeId);
            onEdgeDeleted(edgeId);
            setStatusText(`Edge ${edgeId} deleted`);
        } catch (error) {
            setStatusText(`Error deleting edge: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    };

    if (isLoading) {
        return (
            <div className="absolute inset-0 flex items-center justify-center">
                <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center py-10 text-red-500">
                <p className="text-lg font-medium">Error loading map data:</p>
                <p className="text-sm text-gray-500 mt-1">{error}</p>
            </div>
        );
    }

    return (
        <div className="absolute inset-0">
            {/* Map Status Panel */}
            <div
                className="absolute bottom-8 left-15 bg-white/90 p-4 rounded-lg shadow-lg z-[1000] max-w-sm pointer-events-none"
                style={{ backdropFilter: 'blur(4px)' }}
            >
                <h3 className="font-bold text-gray-800 mb-1 text-sm uppercase tracking-wide">Map Status</h3>
                <p className="text-sm text-gray-700 font-medium">{statusText}</p>
            </div>

            {/* Legend Panel */}
            <div
                className="absolute bottom-8 right-8 bg-white/90 p-4 rounded-lg shadow-lg z-[1000] pointer-events-none"
                style={{ backdropFilter: 'blur(4px)' }}
            >
                <h3 className="font-bold text-gray-800 mb-2 text-sm uppercase tracking-wide">Node Types</h3>
                <div className="flex flex-col gap-2 text-xs">
                    <div className="flex items-center gap-2">
                        <IoIosSpeedometer style={{ color: '#455A64', fontSize: '20px' }} />
                        <span className="text-gray-700 font-medium">METER</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <GiValve style={{ color: '#1E88E5', fontSize: '20px' }} />   
                        <span className="text-gray-700 font-medium">VALVE</span>
                    </div>
                </div>
            </div> 

            <MapContainer
                center={center}
                zoom={13}
                className="h-full w-full"
                zoomControl={false}
            >
                <ZoomControl position="bottomleft" />
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                <MapEvents
                    onAddNode={handleNodeCreated}
                    linkingId={linkingId}
                    setLinkingId={setLinkingId}
                    setStatus={setStatusText}
                />
                
                <MarkerList
                    nodes={nodes}
                    edges={edges}
                    onNodeDeleted={handleNodeDeleted}
                    onNodeMoved={handleNodeMoved}
                    onNodeTypeChanged={handleNodeTypeChanged}
                    onEdgeCreated={handleEdgeCreated}
                    onEdgeTypeChanged={handleEdgeTypeChanged}
                    onEdgeDeleted={handleEdgeDeleted}
                    linkingId={linkingId}
                    setLinkingId={setLinkingId}
                    setStatus={setStatusText}
                />
            </MapContainer>
        </div>
    );
}