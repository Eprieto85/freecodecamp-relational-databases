#!/bin/bash
# Programa que hace preguntas
echo -e "\n~~ Questionnaire ~~\n"
QUESTION1="What's your name?"
QUESTION2="Where are you from?"
QUESTION3="What's your favorite website?"
echo $QUESTION1
read NAME
echo $QUESTION2
read LOCATION
echo $QUESTION3
read WEBSITE
echo -e "\nHello $NAME from $LOCATION. Your favorite website is $WEBSITE.\n"
