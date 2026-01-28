

export function HeadModel() {
    return (
        <group>
            {/* Main Cranium */}
            <mesh position={[0, 0, 0]} scale={[2, 2.5, 3]}>
                <sphereGeometry args={[1, 32, 32]} />
                <meshStandardMaterial
                    color="#1a1a1a"
                    transparent
                    opacity={0.8}
                    roughness={0.3}
                    metalness={0.5}
                    wireframe={true}
                />
            </mesh>

            {/* Inner Brain hint */}
            <mesh position={[0, 0, 0]} scale={[1.8, 2.3, 2.8]}>
                <sphereGeometry args={[1, 16, 16]} />
                <meshStandardMaterial color="#111" />
            </mesh>
        </group>
    );
}
