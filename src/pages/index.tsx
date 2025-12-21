import { useCallback, useEffect, useState } from "react";
import { Navbar } from "../components/navbar";
import { WaterMap } from "../components/water-map";
import { useAuthStore } from "../stores/auth-store";
import type { Node } from "../types/node";
import type { Edge } from "../types/edge";
import { getAllNodes } from "../services/node";
import { getAllEdges } from "../services/edge";
import axios from "axios";

export const Index = () => {
    const { setLoading } = useAuthStore();

    const [nodes, setNodes] = useState<Node[]>([]);
    const [edges, setEdges] = useState<Edge[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchNodes = useCallback(async () => {
        setError(null);
        setIsLoading(true);
        try {
            const apiResponse = await getAllNodes();
            const potentialNodes = apiResponse.data;
            const fetchedNodes: Node[] = Array.isArray(potentialNodes) ? potentialNodes : [];
            setNodes(fetchedNodes);
        } catch (error) {
            if (axios.isAxiosError(error)) {
                const status = error.response?.status;
                if (status == 401) {
                    setError("Authentication required. Attempting to refresh session...");
                    setIsLoading(false);
                    await new Promise((resolve) => setTimeout(resolve, 500));
                    setLoading(true);
                    return;
                } else {
                    setError(
                        `Server error: ${status || "Unknown"}. ${error.response?.data?.message ||
                        error.message ||
                        "No additional details available"
                        }`
                    );
                } 
            } else if (error instanceof Error) {
                setError(`Web error: ${error.message}`);
            } else {
                setError("An unknown error occurred while fetching nodes.");
            }
        } finally {
            setIsLoading(false);
        }
    }, [setLoading]);

    const fetchEdges = useCallback(async () => {
        try {
            const apiResponse = await getAllEdges();
            const potentialEdges = apiResponse.data;
            const fetchedEdges: Edge[] = Array.isArray(potentialEdges) ? potentialEdges : [];
            setEdges(fetchedEdges);
        } catch (error) {
            if (axios.isAxiosError(error)) {
                const status = error.response?.status;
                if (status !== 401) {
                    console.error("Error fetching edges:", error);
                }
            } else {
                console.error("Error fetching edges:", error);
            }
        }
    }, []);

    const fetchData = useCallback(async () => {
        await Promise.all([fetchNodes(), fetchEdges()]);
    }, [fetchNodes, fetchEdges]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleNodeCreated = (node: Node) => {
        setNodes(prevNodes => [...prevNodes, node]);
    };

    const handleNodeDeleted = (node: Node) => {
        setNodes(prevNodes => prevNodes.filter(n => n.id !== node.id));
    };

    const handleNodeUpdated = (updatedNode: Node) => {
        setNodes(prevNodes => 
            prevNodes.map(n => n.id === updatedNode.id ? updatedNode : n)
        );
    };

    const handleEdgeCreated = (edge: Edge) => {
        setEdges(prevEdges => [...prevEdges, edge]);
    };

    const handleEdgeUpdated = (updatedEdge: Edge) => {
        setEdges(prevEdges => 
            prevEdges.map(e => e.id === updatedEdge.id ? updatedEdge : e)
        );
    };

    const handleEdgeDeleted = (edgeId: number) => {
        setEdges(prevEdges => prevEdges.filter(e => e.id !== edgeId));
    };

    const userAvatar = "https://upload.wikimedia.org/wikipedia/commons/7/7c/Profile_avatar_placeholder_large.png";
    
    return (
        <div className="flex flex-col min-h-screen relative">
            <Navbar
                avatar={userAvatar}
            />
            <WaterMap 
                nodes={nodes} 
                edges={edges} 
                isLoading={isLoading} 
                error={error}
                onNodeCreated={handleNodeCreated}
                onNodeDeleted={handleNodeDeleted}
                onNodeUpdated={handleNodeUpdated}
                onEdgeCreated={handleEdgeCreated}
                onEdgeDeleted={handleEdgeDeleted}
                onEdgeUpdated={handleEdgeUpdated}
            />
        </div>
    );
}