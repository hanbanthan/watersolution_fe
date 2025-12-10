import { Navbar } from "../components/navbar";
import { WaterMap } from "../components/water-map";

export const Index = () => {
    const userAvatar = "https://upload.wikimedia.org/wikipedia/commons/7/7c/Profile_avatar_placeholder_large.png";
    return (
        <div className="flex flex-col min-h-screen relative">
            <Navbar 
                avatar={userAvatar}
            />
            <WaterMap />
        </div>
    );
}