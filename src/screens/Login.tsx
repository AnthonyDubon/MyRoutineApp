import { useState } from "react";
import { router } from "expo-router";
import { View, StyleSheet } from "react-native";
import CustomInput from "../components/CustomInput";
import CustomButton from "../components/CustomButton";


export default function Login (){
        //hooks de react: useState, useEffect, useMemo, etc. 
        const [email, setEmail] = useState("");
        const [password, setPassword] = useState("");

        const handleOnPressLogIn = () => {
            router.navigate({ pathname: "/home", params: { email } });
        }

        const handleOnPressSignUp = () => {
            router.navigate("/register");
        }
        const handleOnPressForgotPwd = () => {
            console.log("Imprimiendo desde boton 3");
        }
    return(
 <View style={styles.container}>

      <CustomInput  
        onChangeText={setEmail}
        value={email}
        placeholder='email'
        type='email'
        />
      <CustomInput  
        onChangeText={setPassword}
        value={password}
        placeholder='Contraseña'
        type='password'
        />
      <View style ={styles.buttonsContainer}>
          <CustomButton title = "Log In" onPressButton={handleOnPressLogIn} />
          <CustomButton title = "Sign Up" onPressButton={handleOnPressSignUp} variant='secondary'/>
          <CustomButton title = "Forgot your password?" onPressButton={handleOnPressForgotPwd} variant='tertiary' disabled />
      </View>
    </View>
    );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 50,
    alignItems: 'center',
  },
  buttonsContainer:{
    padding: 15,
  }
});
