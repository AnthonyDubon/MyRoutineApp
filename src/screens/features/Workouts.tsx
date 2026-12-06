import { View,Text } from "react-native"
import { Link } from "expo-router"


export default function Workouts(){

    return(
        <View>
            <Text>Welcome to Workouts</Text>
            <Link href="/new-workout">New workout</Link>
            <Link href="/workout-detail">Workout detail</Link>
        </View>
    )
}
