import { Canvas } from "@react-three/fiber";
import fragmentShader from "../../shaders/fagmentShaders/Spahere.fragment.glsl?raw";
import vertexShader from "../../shaders/vertexShaders/Sphare.vertex.glsl?raw"
import { OrbitControls } from '@react-three/drei';

const Experience = () => {
    return (
        <>
            <Canvas>
                <mesh>
                    {/* <sphereGeometry args={[2, 32, 35]} /> */}

                    <boxGeometry args={[2, 2, 2]} />
                    <shaderMaterial
                        fragmentShader={fragmentShader}
                        vertexShader={vertexShader}
                    />
                </mesh>
                <ambientLight intensity={0.1} />
                <OrbitControls makeDefault />
            </Canvas>
        </>
    )
}

export default Experience