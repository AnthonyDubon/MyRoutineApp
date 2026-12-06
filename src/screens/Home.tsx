import { useLocalSearchParams } from "expo-router"
import { View,Text } from "react-native"
import type { HomeSearchParams } from "../utils/types/NavigationTypes"

export default function Home(){
    const {email} = useLocalSearchParams<HomeSearchParams>();

    return(
        <View>
            <Text>{email ? `Welcome home, ${email}` : "Welcome home"}</Text>
        </View>
    )
}
